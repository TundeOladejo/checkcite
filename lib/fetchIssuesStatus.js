import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";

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

// Helper: Get Last Six Months with Indices
function getLastSixMonths() {
  const today = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push(monthNames[date.getMonth()]);
  }
  return months;
}

export const fetchIssuesByStatus = async () => {
  const orgId = await fetchOrganizationId();
  const issuesRef = collection(db, "issues");
  const q = query(issuesRef); // Apply any filtering here if possible
  const querySnapshotData = await getDocs(q);
  const querySnapshot = querySnapshotData.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })).filter((issue) => issue.organizationId === orgId);

  // Initialize data for all months (with years to handle transitions)
  const today = new Date();
  const startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1); // Start from 6 months ago
  const monthlyData = [];

  for (let i = 0; i < 6; i++) {
    const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
    monthlyData.push({
      month: monthNames[date.getMonth()],
      year: date.getFullYear(),
      resolved: 0,
      pending: 0,
    });
  }

  querySnapshot.forEach((doc) => {
    const status = doc.status; // "resolved" or "pending"
    const rawTimestamp = doc.completedAt || doc.resolvedAt || doc.createdAt;

    if (!rawTimestamp || !["resolved", "pending"].includes(status)) {
      console.warn("Invalid entry:", { rawTimestamp, status });
      return; // Skip invalid entries
    }

    // Convert Firestore Timestamp or raw timestamp
    let date;
    if (rawTimestamp.toDate) {
      date = rawTimestamp.toDate();
    } else {
      date = new Date(rawTimestamp);
    }

    if (isNaN(date.getTime())) {
      console.error("Invalid timestamp:", rawTimestamp);
      return; // Skip invalid entries
    }

    // Match the month and year
    const matchedEntry = monthlyData.find(
      (item) =>
        item.month === monthNames[date.getMonth()] &&
        item.year === date.getFullYear()
    );

    if (matchedEntry) {
      // Increment resolved or pending count
      if (status === "resolved") {
        matchedEntry.resolved += 1;
      } else if (status === "pending") {
        matchedEntry.pending += 1;
      }
    } else {
      console.error("No matching entry found for date:", date);
    }
  });

  // Map only the month names and data to return in the correct format
  const filteredData = monthlyData.map(({ month, resolved, pending }) => ({
    month,
    resolved,
    pending,
  }));

  return filteredData;
};
