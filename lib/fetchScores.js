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

export const fetchScores = async (filters = {}) => {
  try {
    const orgId = await fetchOrganizationId();
    const facilities = await getFacilities();
    const locations = await getLocations();

    // Fetch completed inspections with scores
    const { data: scoresRaw, error: scoresError } = await supabase
      .from("CompletedInspection")
      .select("*")
      .eq("organizationId", orgId);
    if (scoresError) throw scoresError;

    // Fetch all inspections
    const { data: inspectionsRaw, error: inspectionsError } = await supabase
      .from("Inspection")
      .select("*")
      .eq("organizationId", orgId);
    if (inspectionsError) throw inspectionsError;

    let inspections = inspectionsRaw.map((data) => {
      const facilityId = data.facility?.id;
      const facilityValue = data.facility?.value;
      const facility = facilities.find(
        (f) => f.id === facilityId || f.id === facilityValue
      );
      const scoreData = scoresRaw.find((score) => score.inspectionId === data.id);
      const location = locations.find((l) => l.address === facility?.location);

      return {
        id: data.id,
        ...data,
        facility: {
          id: facility?.id || "",
          name: facility?.facilityName || "",
          type: facility?.type || "",
          locationId: location?.id || "",
          locationName: location?.address || ""
        },
        createdAt: new Date(data.createdAt),
        resolvedAt: data.resolvedAt ? new Date(data.resolvedAt) : null,
        score: typeof scoreData?.score === "number" ? scoreData.score : null,
        type: data.type || facility?.type || ""
      };
    });

    // Apply filters
    if (filters.facilities?.length > 0) {
      inspections = inspections.filter((inspection) =>
        filters.facilities.includes(inspection.facility.id)
      );
    }

    if (filters.facilityTypes?.length > 0) {
      inspections = inspections.filter((inspection) =>
        filters.facilityTypes.includes(inspection.type) ||
        filters.facilityTypes.includes(inspection.facility.type)
      );
    }

    if (filters.locations?.length > 0) {
      inspections = inspections.filter((inspection) =>
        filters.locations.includes(inspection.facility.locationId)
      );
    }

    if (filters.dateRange?.from || filters.dateRange?.to) {
      const from = filters.dateRange.from ? new Date(filters.dateRange.from) : null;
      const to = filters.dateRange.to ? new Date(filters.dateRange.to) : null;
      if (to) to.setHours(23, 59, 59, 999);

      inspections = inspections.filter((inspection) => {
        const date = inspection.resolvedAt || inspection.createdAt;
        if (!date) return false;
        return (!from || date >= from) && (!to || date <= to);
      });
    }

    // Prepare monthly aggregation for last 6 months
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      return {
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        pass: 0,
        fail: 0
      };
    });

    inspections.forEach((inspection) => {
      const score = inspection.score;
      const date =
        inspection.createdAt || inspection.resolvedAt;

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
