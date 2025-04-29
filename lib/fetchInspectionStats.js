import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import {
  startOfDay, endOfDay,
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth, endOfMonth,
  fromUnixTime,
  subMonths
} from "date-fns";
import { fetchOrganizationId } from './fetchOrganizationId';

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

const calculatePercentageChange = (current, previous) => {
  if (previous === 0) return "New Facility";
  const change = ((current - previous) / previous) * 100;
  return `${change.toFixed(0)}%`;
};

export const fetchInspectionStats = async (period = "monthly") => {
  const orgId = await fetchOrganizationId();
  if (!orgId) throw new Error("Organization ID not found");

  try {
    // 1. First fetch only completed inspections for this org
    const completedQuery = query(
      collection(db, "completed-inspection"),
      where("organizationId", "==", orgId)
    );
    const completedSnapshot = await getDocs(completedQuery);
    const completedInspections = completedSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // 2. Get unique inspection IDs from completed inspections
    const inspectionIds = [...new Set(completedInspections.map(ci => ci.inspectionId))];
    
    if (inspectionIds.length === 0) {
      return {
        facilityTypeAverages: [],
        overallQualityScore: "0",
        previousOverallQualityScore: "0",
        percentageChange: "0%"
      };
    }

    // 3. Only fetch inspections that have completed inspections
    const inspectionsQuery = query(
      collection(db, "inspections"),
      where("organizationId", "==", orgId),
      where("__name__", "in", inspectionIds)
    );
    const inspectionSnapshot = await getDocs(inspectionsQuery);
    const inspections = inspectionSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const inspectionLookup = inspections.reduce((acc, inspection) => {
      acc[inspection.id] = inspection;
      return acc;
    }, {});

    // Combine data with facility types
    const combinedData = completedInspections
      .map(ci => ({
        ...ci,
        facilityType: inspectionLookup[ci.inspectionId]?.type || "Unknown",
      }))
      .filter(item => item.facilityType !== "Unknown");

    // Get facility types from combined data
    const allFacilityTypes = [...new Set(combinedData.map(item => item.facilityType).filter(Boolean))];

    // Filter data based on period
    const now = new Date();
    let filteredData = [];

    if (period === "daily") {
      const start = startOfDay(now);
      const end = endOfDay(now);
      filteredData = combinedData.filter(item => {
        const completedDate = fromUnixTime(item.completedAt.seconds);
        return completedDate >= start && completedDate <= end;
      });
    } else if (period === "weekly") {
      const start = startOfWeek(now);
      const end = endOfWeek(now);
      filteredData = combinedData.filter(item => {
        const completedDate = fromUnixTime(item.completedAt.seconds);
        return completedDate >= start && completedDate <= end;
      });
    } else if (period === "monthly") {
      const start = startOfMonth(now);
      const end = endOfMonth(now);
      filteredData = combinedData.filter(item => {
        const completedDate = fromUnixTime(item.completedAt.seconds);
        return completedDate >= start && completedDate <= end;
      });
    }

    // Calculate averages
    const facilityTypeAverages = calculateFacilityTypeAverages(filteredData, allFacilityTypes);

    // Calculate overall scores
    const totalScore = facilityTypeAverages.reduce((sum, facility) => {
      return sum + parseFloat(facility.averageScore.replace("%", ""));
    }, 0);
    
    const overallQualityScore = facilityTypeAverages.length > 0 
      ? (totalScore / facilityTypeAverages.length).toFixed(1)
      : "0";

    // Calculate previous month's data
    const previousMonthStart = startOfMonth(subMonths(now, 1));
    const previousMonthEnd = endOfMonth(subMonths(now, 1));
    const previousMonthData = combinedData.filter(item => {
      const completedDate = fromUnixTime(item.completedAt.seconds);
      return completedDate >= previousMonthStart && completedDate <= previousMonthEnd;
    });

    const previousFacilityTypeAverages = calculateFacilityTypeAverages(previousMonthData, allFacilityTypes);
    const previousTotalScore = previousFacilityTypeAverages.reduce((sum, facility) => {
      return sum + parseFloat(facility.averageScore.replace("%", ""));
    }, 0);
    
    const previousOverallQualityScore = previousFacilityTypeAverages.length > 0
      ? (previousTotalScore / previousFacilityTypeAverages.length).toFixed(1)
      : "0";

    // Calculate percentage change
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