import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";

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

// Helper: Get Last Six Months
function getLastSixMonths() {
  const today = new Date();
  const months = [];
  for (let i = 0; i < 6; i++) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push(monthNames[date.getMonth()]);
  }
  return months.reverse();
}

export const fetchIssuesByStatus = async () => {
  const issuesRef = collection(db, "issues");
  const q = query(issuesRef);
  const querySnapshot = await getDocs(q);

  // Initialize data for all months
  const monthlyData = monthNames.map((month) => ({
    month,
    resolved: 0,
    pending: 0,
  }));

  querySnapshot.forEach((doc) => {
    const data = doc.data();
    const status = data.status; // "resolved" or "pending"
    const rawTimestamp = data.completedAt || data.resolvedAt || data.createdAt;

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

    const monthIndex = date.getMonth(); // 0-based index

    if (monthlyData[monthIndex]) {
      // Increment resolved or pending count
      if (status === "resolved") {
        monthlyData[monthIndex].resolved += 1;
      } else if (status === "pending") {
        monthlyData[monthIndex].pending += 1;
      }
    } else {
      console.error("Month index out of range:", monthIndex);
    }
  });

  console.log("Monthly Data:", monthlyData);

  // Filter for the last 6 months
  const lastSixMonths = getLastSixMonths();
  const filteredData = monthlyData.filter((item) =>
    lastSixMonths.includes(item.month)
  );

  // Log the final result for debugging
  console.log("Final Data:", filteredData);
  return filteredData;
};
