import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

const getRandomDeepContrastHSLColor = () => {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 31) + 70;
  const l = Math.floor(Math.random() * 21) + 30;
  return `hsl(${h}, ${s}%, ${l}%)`;
};

export const fetchIssueCounts = async (filters = {}) => {
  const { facility, facilityType, location, dateRange } = filters;
  const orgId = await fetchOrganizationId();
  const issuesRef = collection(db, "completed-inspection");

  const conditions = [where("organizationId", "==", orgId)];
  if (facility) conditions.push(where("facilityId", "==", facility));
  if (facilityType) conditions.push(where("facilityType", "==", facilityType));
  if (location) conditions.push(where("location", "==", location));
  if (dateRange?.from && dateRange?.to) {
    conditions.push(where("completedAt", ">=", dateRange.from));
    conditions.push(where("completedAt", "<=", dateRange.to));
  }

  const q = query(issuesRef, ...conditions);
  const querySnapshot = await getDocs(q);

  const issuePerCategory = {};

  querySnapshot.forEach((doc) => {
    (doc.data().flaggedIssues || []).forEach(({ category }) => {
      if (category) issuePerCategory[category] = (issuePerCategory[category] || 0) + 1;
    });
  });

  return Object.keys(issuePerCategory).map((category) => ({
    label: category,
    value: issuePerCategory[category],
    fill: getRandomDeepContrastHSLColor()
  }));
};
