import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";
import {
  parseISO,
  startOfDay, endOfDay,
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth, endOfMonth,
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

export const fetchInspectionStats = async (period = "monthly") => {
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

    // Filter data based on the selected period
    const now = new Date();
    let filteredData = [];

    if (period === "daily") {
      const start = startOfDay(now);
      const end = endOfDay(now);
      filteredData = combinedData.filter((item) => {
        const completedDate = fromUnixTime(item.completedAt.seconds);
        return completedDate >= start && completedDate <= end;
      });
    } else if (period === "weekly") {
      const start = startOfWeek(now);
      const end = endOfWeek(now);
      filteredData = combinedData.filter((item) => {
        const completedDate = fromUnixTime(item.completedAt.seconds);
        return completedDate >= start && completedDate <= end;
      });
    } else if (period === "monthly") {
      const start = startOfMonth(now);
      const end = endOfMonth(now);
      filteredData = combinedData.filter((item) => {
        const completedDate = fromUnixTime(item.completedAt.seconds);
        return completedDate >= start && completedDate <= end;
      });
    }

    const allFacilityTypes = [...new Set([
      ...inspections.map((item) => item.type).filter(Boolean),
      ...completedInspections.map((item) => item.facilityType).filter(Boolean),
    ])];

    // Calculate current averages for each facility type
    const facilityTypeAverages = calculateFacilityTypeAverages(filteredData, allFacilityTypes);

    // Calculate the Overall Quality Score for the current period
    const totalScore = facilityTypeAverages.reduce((sum, facility) => {
      const score = parseFloat(facility.averageScore.replace("%", ""));
      return sum + score;
    }, 0);
    const overallQualityScore = (totalScore / facilityTypeAverages.length).toFixed(1);

    // Calculate previous month's Overall Quality Score
    const previousMonthStart = startOfMonth(subMonths(now, 1));
    const previousMonthEnd = endOfMonth(subMonths(now, 1));
    const previousMonthData = combinedData.filter((item) => {
      const completedDate = fromUnixTime(item.completedAt.seconds);
      return completedDate >= previousMonthStart && completedDate <= previousMonthEnd;
    });

    const previousFacilityTypeAverages = calculateFacilityTypeAverages(previousMonthData, allFacilityTypes);
    const previousTotalScore = previousFacilityTypeAverages.reduce((sum, facility) => {
      const score = parseFloat(facility.averageScore.replace("%", ""));
      return sum + score;
    }, 0);
    const previousOverallQualityScore = (previousTotalScore / previousFacilityTypeAverages.length).toFixed(1);

    // Calculate percentage change for the Overall Quality Score
    const percentageChange = calculatePercentageChange(
      parseFloat(overallQualityScore),
      parseFloat(previousOverallQualityScore)
    );

    return {
      facilityTypeAverages,
      overallQualityScore,
      previousOverallQualityScore,
      percentageChange,
    };
  } catch (error) {
    console.error("Error fetching inspection stats:", error);
    throw error;
  }
};
