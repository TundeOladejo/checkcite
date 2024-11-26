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

// Function to calculate averages by facility type
const calculateFacilityTypeAverages = (data) => {
  if (!Array.isArray(data)) return [];
  const facilityGroups = data.reduce((acc, item) => {
    const facilityType = item.facilityType || "Unknown";
    if (!acc[facilityType]) acc[facilityType] = [];
    acc[facilityType].push(item);
    return acc;
  }, {});

  return Object.entries(facilityGroups).map(([facilityType, items]) => {
    const totalScore = items.reduce((sum, item) => sum + item.score, 0);
    const count = items.length;
    const finalScore = totalScore / count
    return { facilityType: facilityType.replace(/-/g, " "), averageScore: finalScore.toFixed(0) };
  });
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

    console.log("inspections", inspections);

    // Create a lookup table for inspections by ID
    const inspectionLookup = inspections.reduce((acc, inspection) => {
      acc[inspection.id] = inspection;
      return acc;
    }, {});

    console.log("inspectionLookup", inspectionLookup);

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

    // Group data and calculate averages for daily, weekly, and monthly
    const dailyGrouped = groupByPeriod(combinedData, "daily");
    const weeklyGrouped = groupByPeriod(combinedData, "weekly");
    const monthlyGrouped = groupByPeriod(combinedData, "monthly");

    const dailyAverages = calculateAverages(dailyGrouped);
    const weeklyAverages = calculateAverages(weeklyGrouped);
    const monthlyAverages = calculateAverages(monthlyGrouped);

    // Calculate average scores by facility type
    const facilityTypeAverages = calculateFacilityTypeAverages(combinedData);

    // Log results for debugging
    console.log("Daily Averages:", dailyAverages);
    console.log("Weekly Averages:", weeklyAverages);
    console.log("Monthly Averages:", monthlyAverages);
    console.log("Facility Type Averages:", facilityTypeAverages);
    console.log("Completed Inspections:", completedInspections);
    console.log("Inspection Lookup:", inspectionLookup);
    console.log("Combined Data:", combinedData);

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
