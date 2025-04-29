import { db } from './firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

const monthNames = [
  "January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December",
];

// Helper: Get Last Six Months with Indices
function getLastSixMonths() {
  const today = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({
      month: monthNames[date.getMonth()],
      year: date.getFullYear(),
    });
  }
  return months;
}

export const fetchScores = async (filters = {}) => {
  const { facility, facilityType, location, dateRange } = filters;
  const orgId = await fetchOrganizationId();
  const completedInspectionRef = collection(db, "completed-inspection");

  // Start building the query
  let q = query(completedInspectionRef, where("organizationId", "==", orgId));

  // Apply filters to the query
  if (facility) {
    q = query(q, where("facilityId", "==", facility));
  }
  if (facilityType) {
    q = query(q, where("facilityType", "==", facilityType));
  }
  if (location) {
    q = query(q, where("location", "==", location));
  }
  if (dateRange?.start && dateRange?.end) {
    q = query(q, where("completedAt", ">=", dateRange.start), where("completedAt", "<=", dateRange.end));
  }

  try {
    const querySnapshotData = await getDocs(q);
    const querySnapshot = querySnapshotData.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Initialize data for the last six months
    const lastSixMonths = getLastSixMonths();
    const monthlyData = lastSixMonths.map(({ month, year }) => ({
      month,
      year,
      pass: 0,
      fail: 0,
    }));

    querySnapshot.forEach((doc) => {
      const { score, completedAt } = doc;
      if (typeof score !== "number" || !completedAt) {
        console.warn("Invalid entry:", { completedAt, score });
        return; // Skip invalid entries
      }

      // Convert Firestore Timestamp to a Date object
      let date = completedAt.toDate ? completedAt.toDate() : new Date(completedAt);
      if (isNaN(date.getTime())) {
        console.error("Invalid timestamp:", completedAt);
        return; // Skip invalid entries
      }

      // Match the month and year
      const matchedEntry = monthlyData.find(
        (item) => item.month === monthNames[date.getMonth()] && item.year === date.getFullYear()
      );

      if (matchedEntry) {
        // Increment pass or fail count based on score
        if (score >= 80) {
          matchedEntry.pass += 1;
        } else {
          matchedEntry.fail += 1;
        }
      } else {
        console.error("No matching entry found for date:", date);
      }
    });

    // Return the filtered monthly data
    return monthlyData.map(({ month, pass, fail }) => ({
      month,
      pass,
      fail,
    }));

  } catch (error) {
    console.error("Error fetching scores:", error);
    return [];  // Return an empty array on error
  }
};
