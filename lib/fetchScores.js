import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";
import { fetchFacilities } from "./fetchFacilities";
import { fetchLocations } from "./fetchLocations";

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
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
    const scoresCollection = collection(db, "completed-inspection");
    const scoresSnapshot = await getDocs(scoresCollection);
    const scoresList = scoresSnapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter((facility) => facility.organizationId === orgId);
    const inspectionScores = scoresList;
    const completedInspectionRef = collection(db, "inspections");

    // Base query
    const q = query(
      completedInspectionRef,
      where("organizationId", "==", orgId)
    );
    const snapshot = await getDocs(q);

    // Transform and filter inspections
    let inspections = snapshot.docs.map((doc) => {
      const data = doc.data();
      const facilityId = data.facility?.id;
      const facilityValue = data.facility?.value;
      const facility = facilities.find(
        (f) => f.id === facilityValue || f.id === facilityId
      );
      const scoreData = inspectionScores.find(
        (score) => score.inspectionId === doc.id
      );

      const locationName = locations.find((l) => l.address === facility?.location);

      return {
        id: doc.id,
        ...data,
        facility: {
          id: facility ? facility.id : "",
          name: facility ? facility.facilityName : "",
          type: facility ? facility.type : "",
        },
        createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
        resolvedAt: data.resolvedAt?.toDate?.() || null,
        location: locationName?.id || "",
        type: data.type || facility?.type || "",
        score: typeof scoreData?.score === "number" ? scoreData.score : null,
      };
    });

    // Apply filters
    if (filters.facility) {
      inspections = inspections.filter(
        (inspection) =>
          inspection.facility?.value === filters.facility ||
          inspection.facility?.id === filters.facility
      );
    }

    if (filters.facilityType) {
      inspections = inspections.filter(
        (inspection) =>
          inspection.type === filters.facilityType ||
          inspection.facility?.type === filters.facilityType
      );
    }

    if (filters.location) {
      inspections = inspections.filter(
        (inspection) => inspection.location === filters.location
      );
    }

    if (filters.dateRange?.from || filters.dateRange?.to) {
      const from = filters.dateRange.from
        ? new Date(filters.dateRange.from)
        : null;
      const to = filters.dateRange.to ? new Date(filters.dateRange.to) : null;
      const fromTime = from?.getTime();
      const toTime = to?.getTime();

      inspections = inspections.filter((inspection) => {
        const date = inspection.resolvedAt || inspection.createdAt;
        const dateTime = date.getTime();
        return (
          (!fromTime || dateTime >= fromTime) && (!toTime || dateTime <= toTime)
        );
      });
    }

    // Initialize monthly data
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(
        startDate.getFullYear(),
        startDate.getMonth() + i,
        1
      );
      return {
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        pass: 0,
        fail: 0,
      };
    });

    // Group by month
    inspections.forEach((doc) => {
      const score = doc.score;
      const date = doc.createdAt || doc.completedAt || doc.resolvedAt;

      if (typeof score !== "number") {
        return;
      }

      if (!date || isNaN(date.getTime())) return;

      const index =
        (date.getFullYear() - startDate.getFullYear()) * 12 +
        date.getMonth() -
        startDate.getMonth();

      if (index >= 0 && index < monthlyData.length) {
        if (score >= 80) {
          monthlyData[index].pass += 1;
        } else {
          monthlyData[index].fail += 1;
        }
      } else {
        console.warn("Score outside date range:", date);
      }
    });

    const filteredData = monthlyData.map(({ month, pass, fail }) => ({
      month,
      pass,
      fail,
    }));

    return filteredData;
  } catch (error) {
    console.error("Error in fetchinspectionsByStatus:", error);
    throw error;
  }
};
