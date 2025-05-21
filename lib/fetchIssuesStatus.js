import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";
import { fetchFacilities } from "./fetchFacilities";
import { fetchLocations } from "./fetchLocations";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

let cachedFacilities = null;
let cachedLocations = null;

async function getFacilities() {
  if (!cachedFacilities) {
    cachedFacilities = await fetchFacilities();
  }
  return cachedFacilities;
}

async function getLocations() {
  if (!cachedLocations) {
    cachedLocations = await fetchLocations();
  }
  return cachedLocations;
}

export const fetchIssuesByStatus = async (filters = {}) => {
  try {
    const orgId = await fetchOrganizationId();
    const facilities = await getFacilities();
    const locations = await getLocations();
    const issuesRef = collection(db, "issues");

    // Base query
    const q = query(issuesRef, where("organizationId", "==", orgId));
    const snapshot = await getDocs(q);
    
    // Transform and filter issues
    let issues = snapshot.docs.map(doc => {
      const data = doc.data();
      const facilityId = data.facility?.id;
      const facilityValue = data.facility?.value;
      const facility = facilities.find(f => f.id === facilityValue || f.id === facilityId);
      const locationName = locations.find((l) => l.address === facility?.location);
      
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
        resolvedAt: data.resolvedAt?.toDate?.() || null,
        location: locationName.id || "",
        type: data.type || facility?.type || ""
      };
    });

    // Apply filters
    if (filters.facility) {
      issues = issues.filter(issue => 
        issue.facility?.value === filters.facility || 
        issue.facility?.id === filters.facility
      );
    }
    
    if (filters.facilityType) {
      issues = issues.filter(issue => 
        issue.type === filters.facilityType ||
        issue.facility?.type === filters.facilityType
      );
    }
    
    if (filters.location) {
      issues = issues.filter(issue => 
        issue.location === filters.location
      );
    }
    
    if (filters.dateRange?.from || filters.dateRange?.to) {
      const from = filters.dateRange.from ? new Date(filters.dateRange.from) : null;
      const to = filters.dateRange.to ? new Date(filters.dateRange.to) : null;
      const fromTime = from?.getTime();
      const toTime = to?.getTime();
      
      issues = issues.filter(issue => {
        const date = issue.resolvedAt || issue.createdAt;
        const dateTime = date.getTime();
        return (!fromTime || dateTime >= fromTime) && (!toTime || dateTime <= toTime);
      });
    }

    // Initialize monthly data
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      return {
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        resolved: 0,
        pending: 0,
      };
    });

    // Group by month
    issues.forEach(issue => {
      const status = issue.status?.toLowerCase();
      const date = issue.resolvedAt || issue.createdAt;
      
      if (!["resolved", "pending"].includes(status)) return;
      if (!date || isNaN(date.getTime())) return;

      const entry = monthlyData.find(
        item => item.month === monthNames[date.getMonth()] && 
                item.year === date.getFullYear()
      );
      
      if (entry) {
        entry[status] += 1;
      }
    });

    return monthlyData.map(({ month, resolved, pending }) => ({
      month,
      resolved,
      pending
    }));

  } catch (error) {
    console.error("Error in fetchIssuesByStatus:", error);
    throw error;
  }
};