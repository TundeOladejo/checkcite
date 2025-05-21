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

export const fetchScores = async (filters = {}) => {
  try {
    const orgId = await fetchOrganizationId();
    const facilities = await getFacilities();
    const locations = await getLocations();

    // Get completed inspections with scores
    const scoresCollection = collection(db, "completed-inspection");
    const scoresSnapshot = await getDocs(scoresCollection);
    const scoresList = scoresSnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter(score => score.organizationId === orgId);

    // Get all inspections
    const inspectionsRef = collection(db, "inspections");
    const q = query(inspectionsRef, where("organizationId", "==", orgId));
    const snapshot = await getDocs(q);

    // Transform inspections with their scores and location info
    let inspections = snapshot.docs.map(doc => {
      const data = doc.data();
      const facilityId = data.facility?.id;
      const facilityValue = data.facility?.value;
      const facility = facilities.find(f => f.id === facilityValue || f.id === facilityId);
      const scoreData = scoresList.find(score => score.inspectionId === doc.id);
      const location = locations.find(l => l.address === facility?.location);

      return {
        id: doc.id,
        ...data,
        facility: {
          id: facility?.id || "",
          name: facility?.facilityName || "",
          type: facility?.type || "",
          locationId: location?.id || "",
          locationName: location?.address || ""
        },
        createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
        resolvedAt: data.resolvedAt?.toDate?.() || null,
        score: typeof scoreData?.score === "number" ? scoreData.score : null,
        type: data.type || facility?.type || ""
      };
    });

    // Apply filters
    // Facility filter - check against both id and value
    if (filters.facilities?.length > 0) {
      inspections = inspections.filter(inspection => {
        return filters.facilities.some(facilityId =>
          inspection.facility?.id === facilityId ||
          inspection.facility?.value === facilityId
        );
      });
    }

    // Facility type filter
    if (filters.facilityTypes?.length > 0) {
      inspections = inspections.filter(inspection => {
        return filters.facilityTypes.some(type =>
          inspection.type === type ||
          inspection.facility?.type === type
        );
      });
    }

    // Location filter - check against locationId
    if (filters.locations?.length > 0) {
      inspections = inspections.filter(inspection => {
        return filters.locations.some(locationId =>
          inspection.facility?.locationId === locationId
        );
      });
    }

    // Date range filter
    if (filters.dateRange?.from || filters.dateRange?.to) {
      const from = filters.dateRange.from ? new Date(filters.dateRange.from) : null;
      const to = filters.dateRange.to ? new Date(filters.dateRange.to) : null;

      if (to) to.setHours(23, 59, 59, 999);

      inspections = inspections.filter(inspection => {
        const date = inspection.resolvedAt || inspection.createdAt;
        if (!date) return false;

        const dateTime = date.getTime();
        return (
          (!from || dateTime >= from.getTime()) &&
          (!to || dateTime <= to.getTime())
        );
      });
    }

    // Initialize monthly data (last 6 months)
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      return {
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        pass: 0,
        fail: 0,
      };
    });

    // Count passes and fails by month
    inspections.forEach(inspection => {
      const score = inspection.score;
      const date = inspection.createdAt || inspection.completedAt || inspection.resolvedAt;

      if (typeof score !== "number" || !date || isNaN(date.getTime())) return;

      const monthDiff =
        (date.getFullYear() - startDate.getFullYear()) * 12 +
        date.getMonth() - startDate.getMonth();

      if (monthDiff >= 0 && monthDiff < monthlyData.length) {
        if (score >= 80) {
          monthlyData[monthDiff].pass++;
        } else {
          monthlyData[monthDiff].fail++;
        }
      }
    });

    return monthlyData.map(({ month, pass, fail }) => ({ month, pass, fail }));

  } catch (error) {
    console.error("Error in fetchScores:", error);
    throw error;
  }
};
