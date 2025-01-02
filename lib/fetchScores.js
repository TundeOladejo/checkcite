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

export const fetchScores = async () => {
  const completedInspectionRef = collection(db, "completed-inspection");
  const q = query(completedInspectionRef);
  const querySnapshot = await getDocs(q);

  // Initialize data for the last six months
  const lastSixMonths = getLastSixMonths();
  const monthlyData = lastSixMonths.map(({ month, year }) => ({
    month,
    year,
    pass: 0,
    fail: 0,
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

    // Match the month and year
    const matchedEntry = monthlyData.find(
      (item) =>
        item.month === monthNames[date.getMonth()] &&
        item.year === date.getFullYear()
    );

    if (matchedEntry) {
      // Increment pass or fail
      if (score >= 80) {
        matchedEntry.pass += 1;
      } else {
        matchedEntry.fail += 1;
      }
    } else {
      console.error("No matching entry found for date:", date);
    }
  });

  // Map only the month names and data to return in the correct format
  const filteredData = monthlyData.map(({ month, pass, fail }) => ({
    month,
    pass,
    fail,
  }));

  return filteredData;
};
