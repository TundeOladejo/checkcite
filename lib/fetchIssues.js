import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchIssues = async () => {
  const orgId = await fetchOrganizationId()
  const issuesCollection = collection(db, "issues");
  const issuesSnapshot = await getDocs(issuesCollection);
  const issuesData = issuesSnapshot.data().filter((issue) => issue.organizationId === orgId);

  return issuesData;
};
