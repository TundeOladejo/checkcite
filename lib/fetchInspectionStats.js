import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";
import {
  parseISO,
  format,
  startOfWeek,
  startOfMonth,
  fromUnixTime,
} from "date-fns";

// Function to group data by period (daily, weekly, monthly)
const groupByPeriod = (data, period) => {
  return data.reduce((acc, item) => {
    if (
      !item.completedAt ||
      typeof item.completedAt !== "object" ||
      !item.completedAt.seconds
    ) {
      console.warn("Invalid or missing completedAt:", item);
      return acc; // Skip invalid items
    }

    const date = fromUnixTime(item.completedAt.seconds);
    let key;
    if (period === "daily") {
      key = format(date, "yyyy-MM-dd");
    } else if (period === "weekly") {
      key = format(startOfWeek(date), "yyyy-MM-dd");
    } else if (period === "monthly") {
      key = format(startOfMonth(date), "yyyy-MM");
    }

    if (!acc[key]) acc[key] = [];
    acc[key].push(item);

    return acc;
  }, {});
};

// Function to calculate averages for grouped data
const calculateAverages = (groupedData) => {
  return Object.entries(groupedData).map(([key, items]) => {
    const totalScore = items.reduce((sum, item) => sum + item.score, 0);
    const count = items.length;
    return { period: key, averageScore: totalScore / count };
  });
};

// Function to calculate averages by facility type, including those without scores
// Function to calculate averages by facility type, including those without scores
const calculateFacilityTypeAverages = (completedData, allFacilityTypes) => {
  if (!Array.isArray(completedData)) return [];

  // Group completed inspection data by facility type
  const facilityGroups = completedData.reduce((acc, item) => {
    const facilityType = item.facilityType || "Unknown"; // Default to "Unknown" if facilityType is not present
    if (!acc[facilityType]) acc[facilityType] = [];
    acc[facilityType].push(item);
    return acc;
  }, {});

  // Iterate over the allFacilityTypes list to include those without scores (from inspections)
  const facilityTypeAverages = allFacilityTypes.map((facilityType) => {
    const items = facilityGroups[facilityType] || [];

    if (items.length > 0) {
      // Calculate average score for this facility type if it has items with valid scores
      const totalScore = items.reduce((sum, item) => sum + item.score, 0);
      const count = items.length;
      const finalScore = totalScore / count;
      return {
        facilityType: facilityType
          ? facilityType.replace(/-/g, " ")
          : "Unknown", // Add check for undefined facilityType
        averageScore: `${finalScore.toFixed(0)}%`,
      };
    } else {
      // For facility types without scores or with N/A, return 0% average score
      return {
        facilityType: facilityType
          ? facilityType.replace(/-/g, " ")
          : "Unknown", // Add check for undefined facilityType
        averageScore: "0%", // Set the default value for facilities without valid scores
      };
    }
  });

  console.log("facilityTypeAverages", facilityTypeAverages);

  return facilityTypeAverages;
};

// Main function to fetch data and calculate scores
export const fetchInspectionStats = async () => {
  const completedInspectionRef = collection(db, "completed-inspection");
  const inspectionRef = collection(db, "inspections");

  try {
    // Fetch completed-inspection data
    const completedInspectionSnapshot = await getDocs(
      query(completedInspectionRef)
    );
    const completedInspections = completedInspectionSnapshot.docs.map(
      (doc) => ({
        id: doc.id,
        ...doc.data(),
      })
    );

    // Fetch inspection data
    const inspectionSnapshot = await getDocs(query(inspectionRef));
    const inspections = inspectionSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Create a lookup table for inspections by ID
    const inspectionLookup = inspections.reduce((acc, inspection) => {
      acc[inspection.id] = inspection;
      return acc;
    }, {});

    // Combine completed-inspection data with inspection data
    const combinedData = completedInspections
      .map((ci) => {
        const inspection = inspectionLookup[ci.inspectionId];
        if (!inspection) {
          console.warn(
            "No matching inspection found for completed inspection:",
            ci
          );
        }
        return {
          ...ci,
          facilityType: inspection?.type || "Unknown",
          inspectionType: inspection?.type || "Unknown",
        };
      })
      .filter((item) => item.facilityType !== "Unknown"); // Filter out invalid entries

    // Create a list of all facility types (from both inspections and completed-inspection)
    const allFacilityTypes = [
      ...new Set([
        ...inspections.map((item) => item.type).filter((type) => type), // Filter out undefined or null values
        ...completedInspections
          .map((item) => item.facilityType)
          .filter((facilityType) => facilityType), // Filter out undefined or null values
      ]),
    ];

    // Group data and calculate averages for daily, weekly, and monthly
    const dailyGrouped = groupByPeriod(combinedData, "daily");
    const weeklyGrouped = groupByPeriod(combinedData, "weekly");
    const monthlyGrouped = groupByPeriod(combinedData, "monthly");

    const dailyAverages = calculateAverages(dailyGrouped);
    const weeklyAverages = calculateAverages(weeklyGrouped);
    const monthlyAverages = calculateAverages(monthlyGrouped);

    // Calculate average scores by facility type, including those with no scores
    const facilityTypeAverages = calculateFacilityTypeAverages(
      combinedData,
      allFacilityTypes
    );

    return {
      dailyAverages,
      weeklyAverages,
      monthlyAverages,
      facilityTypeAverages,
    };
  } catch (error) {
    console.error("Error fetching inspection stats:", error);
    throw error;
  }
};
