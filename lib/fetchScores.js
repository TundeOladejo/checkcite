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

export const fetchScores = async () => {
  const completedInspectionRef = collection(db, "completed-inspection");
  const q = query(completedInspectionRef);
  const querySnapshot = await getDocs(q);

  // Initialize data for all months
  const monthlyData = monthNames.map((month) => ({
    month,
    pass: 0,
    fail: 0
  }));

  querySnapshot.forEach((doc) => {
    const data = doc.data();
    const score = data.score;
    const rawTimestamp = data.completedAt || data.resolvedAt;

    if (!rawTimestamp || typeof score !== "number") {
      console.warn("Invalid entry:", { rawTimestamp, score });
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
      // Increment pass or fail
      if (score >= 80) {
        monthlyData[monthIndex].pass += 1;
      } else {
        monthlyData[monthIndex].fail += 1;
      }
    } else {
      console.error("Month index out of range:", monthIndex);
    }
  });

  console.log("monthly",  monthlyData)

  // Filter for the last 6 months
  const lastSixMonths = getLastSixMonths();
  const filteredData = monthlyData.filter((item) =>
    lastSixMonths.includes(item.month)
  );

  // Log the final result for debugging
  console.log("Final Data:", filteredData);
  return filteredData;
};
