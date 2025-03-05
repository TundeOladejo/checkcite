import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

// Function to generate a random HSL color
const getRandomDeepContrastHSLColor = () => {
  const h = Math.floor(Math.random() * 360); // Random hue between 0 and 360
  const s = Math.floor(Math.random() * 31) + 70; // Saturation between 70% and 100%
  const l = Math.floor(Math.random() * 21) + 30; // Lightness between 30% and 50%
  return `hsl(${h}, ${s}%, ${l}%)`; // Return HSL color string
};

export const fetchIssueCounts = async () => {
  const orgId = await fetchOrganizationId();
  const issuesRef = collection(db, "completed-inspection");
  const q = query(issuesRef);
  const querySnapshotData = await getDocs(q);
  const querySnapshot = querySnapshotData.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })).filter((issue) => issue.organizationId === orgId);

  console.log("querySnapshot", querySnapshot)

  // Initialize an empty object to hold category counts dynamically
  const issuePerCategory = {};

  // Fetch issue counts and accumulate
  querySnapshot.forEach((doc) => {
    const flaggedIssues = doc.flaggedIssues || [];

    flaggedIssues.forEach((issue) => {
      const category = issue.category;

      if (category) {
        // Increment count for existing or new category
        issuePerCategory[category] = (issuePerCategory[category] || 0) + 1;
      }
    });
  });

  // Convert the issuePerCategory object to the desired array format
  const formattedData = Object.keys(issuePerCategory).map((category) => ({
    label: category,
    value: issuePerCategory[category],
    fill: getRandomDeepContrastHSLColor() // Assign a random HSL color for each category
  }));

  console.log("formattedData", formattedData )

  return formattedData;
};
