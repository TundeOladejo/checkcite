import { fetchOrganizationId } from "./fetchOrganizationId";
import { fetchFacilities } from "./fetchFacilities";
import { fetchLocations } from "./fetchLocations";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

let cachedFacilities = null;
let cachedLocations = null;

async function getFacilities() {
  if (!cachedFacilities) cachedFacilities = await fetchFacilities();
  return cachedFacilities;
}

async function getLocations() {
  if (!cachedLocations) cachedLocations = await fetchLocations();
  return cachedLocations;
}

export const fetchIssuesByStatus = async (filters = {}) => {
  try {
    const orgId = await fetchOrganizationId();
    const facilities = await getFacilities();
    const locations = await getLocations();

    const { data: issuesRaw, error } = await supabase
      .from("Issue")
      .select("*")
      .eq("organizationId", orgId);

    if (error) throw error;

    let issues = issuesRaw.map((data) => {
      const facilityId = data.facility?.id;
      const facilityValue = data.facility?.value;
      const facility = facilities.find(
        (f) => f.id === facilityId || f.id === facilityValue
      );
      const location = locations.find((l) => l.address === facility?.location);

      return {
        id: data.id,
        ...data,
        facility: {
          id: facility?.id || "",
          name: facility?.facilityName || "",
          type: facility?.type || "",
          locationId: location?.id || ""
        },
        createdAt: new Date(data.createdAt),
        resolvedAt: data.resolvedAt ? new Date(data.resolvedAt) : null,
        type: data.type || facility?.type || "",
        status: data.status?.toLowerCase() || ""
      };
    });

    // Apply filters
    if (filters.facilities?.length > 0) {
      issues = issues.filter(issue =>
        filters.facilities.includes(issue.facility.id)
      );
    }

    if (filters.facilityTypes?.length > 0) {
      issues = issues.filter(issue =>
        filters.facilityTypes.includes(issue.type) ||
        filters.facilityTypes.includes(issue.facility.type)
      );
    }

    if (filters.locations?.length > 0) {
      issues = issues.filter(issue =>
        filters.locations.includes(issue.facility.locationId)
      );
    }

    if (filters.dateRange?.from || filters.dateRange?.to) {
      const from = filters.dateRange.from ? new Date(filters.dateRange.from) : null;
      const to = filters.dateRange.to ? new Date(filters.dateRange.to) : null;
      if (to) to.setHours(23, 59, 59, 999);

      issues = issues.filter((issue) => {
        const date = issue.resolvedAt || issue.createdAt;
        if (!date) return false;
        return (!from || date >= from) && (!to || date <= to);
      });
    }

    // Set up 6-month aggregation
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      return {
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        resolved: 0,
        pending: 0
      };
    });

    // Tally issues per month by status
    issues.forEach((issue) => {
      const status = issue.status;
      const date = issue.resolvedAt || issue.createdAt;
      if (!["resolved", "pending"].includes(status) || !date) return;

      const entry = monthlyData.find(
        (item) =>
          item.month === monthNames[date.getMonth()] &&
          item.year === date.getFullYear()
      );

      if (entry) {
        entry[status]++;
      }
    });

    // Return final output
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
