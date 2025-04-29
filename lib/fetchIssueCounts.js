import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

// Helper function for random color generation
const getRandomDeepContrastHSLColor = () => {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 31) + 70;
  const l = Math.floor(Math.random() * 21) + 30;
  return `hsl(${h}, ${s}%, ${l}%)`;
};

// Memoizing organizationId for optimization
let cachedOrgId = null;
const getCachedOrgId = async () => {
  if (!cachedOrgId) {
    cachedOrgId = await fetchOrganizationId();
  }
  return cachedOrgId;
};

export const fetchIssueCounts = async (filters = {}) => {
  const { facility, facilityType, location, dateRange } = filters;

  // Get the cached organization ID
  const orgId = await getCachedOrgId();
  
  const issuesRef = collection(db, "completed-inspection");

  // Conditions to apply based on the filters provided
  const conditions = [where("organizationId", "==", orgId)];

  if (facility) conditions.push(where("facilityId", "==", facility));
  if (facilityType) conditions.push(where("facilityType", "==", facilityType));
  if (location) conditions.push(where("location", "==", location));

  // Combine date range conditions for efficient query
  if (dateRange?.from && dateRange?.to) {
    const from = new Date(dateRange.from).toISOString();  // Ensure the date is in ISO string format
    const to = new Date(dateRange.to).toISOString();      // Ensure the date is in ISO string format
    conditions.push(where("completedAt", ">=", from));
    conditions.push(where("completedAt", "<=", to));
  }

  const q = query(issuesRef, ...conditions);
  const querySnapshot = await getDocs(q);

  // Initialize an object to count issues by category
  const issuePerCategory = {};

  // Process the documents from Firestore
  querySnapshot.forEach((doc) => {
    const flaggedIssues = doc.data().flaggedIssues || [];
    flaggedIssues.forEach(({ category }) => {
      if (category) {
        // Increment the count for the category
        issuePerCategory[category] = (issuePerCategory[category] || 0) + 1;
      }
    });
  });

  // Map the issue counts into an array with labels and values
  const result = Object.keys(issuePerCategory).map((category) => ({
    label: category,
    value: issuePerCategory[category],
    fill: getRandomDeepContrastHSLColor()
  }));

  // Return the result, even if empty
  return result;
};
