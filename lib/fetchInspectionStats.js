import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";
import {
  parseISO,
  format,
  startOfWeek,
  startOfMonth,
  fromUnixTime,
  subMonths,
  isSameMonth
} from "date-fns";
import { fetchOrganizationId } from './fetchOrganizationId';

// Group data by period (daily, weekly, monthly)
const groupByPeriod = (data, period) => {
  return data.reduce((acc, item) => {
    if (!item.completedAt || !item.completedAt.seconds) {
      console.warn("Invalid or missing completedAt:", item);
      return acc;
    }

    const date = fromUnixTime(item.completedAt.seconds);
    let key = "";
    if (period === "daily") key = format(date, "yyyy-MM-dd");
    else if (period === "weekly") key = format(startOfWeek(date), "yyyy-MM-dd");
    else if (period === "monthly") key = format(startOfMonth(date), "yyyy-MM");

    if (!acc[key]) acc[key] = [];
    acc[key].push(item);

    return acc;
  }, {});
};

// Calculate averages for grouped data
const calculateAverages = (groupedData) => {
  return Object.entries(groupedData).map(([key, items]) => {
    const totalScore = items.reduce((sum, item) => sum + (item.score || 0), 0);
    const count = items.length;
    return { period: key, averageScore: (totalScore / count).toFixed(2) };
  });
};

// Calculate averages by facility type, including those without scores
const calculateFacilityTypeAverages = (completedData, allFacilityTypes) => {
  const facilityGroups = completedData.reduce((acc, item) => {
    const facilityType = item.facilityType || "Unknown";
    if (!acc[facilityType]) acc[facilityType] = [];
    acc[facilityType].push(item);
    return acc;
  }, {});

  return allFacilityTypes.map((facilityType) => {
    const items = facilityGroups[facilityType] || [];
    const totalScore = items.reduce((sum, item) => sum + (item.score || 0), 0);
    const count = items.length;
    return {
      facilityType: facilityType.replace(/-/g, " "),
      averageScore: count > 0 ? `${((totalScore / count)).toFixed(0)}%` : "0%",
    };
  });
};

// Calculate percentage change between current and previous averages
const calculatePercentageChange = (current, previous) => {
  if (previous === 0) return "New Facility";
  const change = ((current - previous) / previous) * 100;
  return `${change.toFixed(0)}%`;
};

const calculateFacilityTypePercentageChange = (currentAverages, previousAverages) => {
  return currentAverages.map((current) => {
    const previous = previousAverages.find((prev) => prev.facilityType === current.facilityType);
    const previousAverage = previous ? parseFloat(previous.averageScore.replace("%", "")) : 0;
    const currentAverage = parseFloat(current.averageScore.replace("%", ""));
    return {
      facilityType: current.facilityType,
      currentAverage: current.averageScore,
      previousAverage: previous ? previous.averageScore : "0%",
      percentageChange: calculatePercentageChange(currentAverage, previousAverage),
    };
  });
};

// Fetch inspection stats
export const fetchInspectionStats = async (previousMonthlyAverages = []) => {
  const orgId = await fetchOrganizationId();
  const completedInspectionRef = collection(db, "completed-inspection");
  const inspectionRef = collection(db, "inspections");

  try {
    const completedInspectionSnapshot = await getDocs(query(completedInspectionRef));
    const completedInspections = completedInspectionSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })).filter((inspection) => inspection.organizationId === orgId);

    const inspectionSnapshot = await getDocs(query(inspectionRef));
    const inspections = inspectionSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })).filter((inspection) => inspection.organizationId === orgId);

    const inspectionLookup = inspections.reduce((acc, inspection) => {
      acc[inspection.id] = inspection;
      return acc;
    }, {});

    const combinedData = completedInspections
      .map((ci) => ({
        ...ci,
        facilityType: inspectionLookup[ci.inspectionId]?.type || "Unknown",
      }))
      .filter((item) => item.facilityType !== "Unknown");

    const allFacilityTypes = [...new Set([
      ...inspections.map((item) => item.type).filter(Boolean),
      ...completedInspections.map((item) => item.facilityType).filter(Boolean),
    ])];

    const currentMonth = new Date(); // Current month (January in your case)
    const lastMonth = subMonths(currentMonth, 1); // Last month (December)

    // Filter data for the last month
    const lastMonthData = combinedData.filter((item) => {
      if (!item.completedAt || !item.completedAt.seconds) return false;
      const completedDate = fromUnixTime(item.completedAt.seconds);
      return isSameMonth(completedDate, lastMonth);
    });

    // Group last month's data by facility type
    const lastMonthGrouped = lastMonthData.reduce((acc, item) => {
      const facilityType = item.facilityType || "Unknown";
      if (!acc[facilityType]) acc[facilityType] = [];
      acc[facilityType].push(item);
      return acc;
    }, {});

    // Calculate averages for last month
    const lastMonthAverages = Object.entries(lastMonthGrouped).map(([facilityType, items]) => {
      const totalScore = items.reduce((sum, item) => sum + (item.score || 0), 0);
      const count = items.length;
      return {
        facilityType: facilityType.replace(/-/g, " "),
        averageScore: count > 0 ? `${((totalScore / count)).toFixed(0)}%` : "0%",
      };
    });

    // Update previousMonthlyAverages with last month's data
    previousMonthlyAverages = lastMonthAverages;

    const dailyGrouped = groupByPeriod(combinedData, "daily");
    const weeklyGrouped = groupByPeriod(combinedData, "weekly");
    const monthlyGrouped = groupByPeriod(combinedData, "monthly");

    const dailyAverages = calculateAverages(dailyGrouped);
    const weeklyAverages = calculateAverages(weeklyGrouped);
    const monthlyAverages = calculateAverages(monthlyGrouped);

    const facilityTypeAverages = calculateFacilityTypeAverages(combinedData, allFacilityTypes);
    const facilityTypePercentageChanges = calculateFacilityTypePercentageChange(
      facilityTypeAverages,
      previousMonthlyAverages
    );

    return {
      dailyAverages,
      weeklyAverages,
      monthlyAverages,
      facilityTypeAverages,
      facilityTypePercentageChanges,
    };
  } catch (error) {
    console.error("Error fetching inspection stats:", error);
    throw error;
  }
};
