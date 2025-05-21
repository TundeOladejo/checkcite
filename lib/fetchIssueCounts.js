import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';
import { fetchFacilities } from './fetchFacilities';
import { fetchLocations } from "./fetchLocations";

const getRandomDeepContrastHSLColor = () => {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 31) + 70;
  const l = Math.floor(Math.random() * 21) + 30;
  return `hsl(${h}, ${s}%, ${l}%)`;
};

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

export const fetchIssueCounts = async (filters = {}) => {
  try {
    const orgId = await fetchOrganizationId();
    const facilities = await getFacilities();
    const locations = await getLocations();
    const completedInspections = collection(db, "completed-inspection");
    const completedInspectionsSnapshot = await getDocs(completedInspections);
    const scoresList = completedInspectionsSnapshot.docs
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
      const issueCountInspectionData = inspectionScores.find(
        (score) => score.inspectionId === doc.id
      );

      const locationName = locations.find((l) => l.address === facility?.location);

      return {
        id: doc.id,
        facility: {
          id: facility ? facility.id : "",
          name: facility ? facility.facilityName : "",
          type: facility ? facility.type : "",
        },
        createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
        resolvedAt: data.resolvedAt?.toDate?.() || null,
        location: locationName?.id || "",
        type: data.type || facility?.type || "",
        flaggedIssues: issueCountInspectionData?.flaggedIssues,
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

    // Count issues by category
    const issuePerCategory = {};

    inspections.forEach((inspection) => {
      (inspection.flaggedIssues || []).forEach(({ category }) => {
        if (category) {
          issuePerCategory[category] = (issuePerCategory[category] || 0) + 1;
        }
      });
    });

    // Convert to array format with colors
    const result =  Object.keys(issuePerCategory).map((category) => ({
      label: category,
      value: issuePerCategory[category],
      fill: getRandomDeepContrastHSLColor()
    }));

    console.log("results", result)

    return result

  } catch (error) {
    console.error("Error in fetchIssueCounts:", error);
    throw error;
  }
};
