import { db } from './firebase';
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchIssues = async () => {
  const orgId = await fetchOrganizationId()
  const issuesCollection = collection(db, "issues");
  const q = query(issuesCollection, orderBy("serialNumber", "desc"));
  const querySnapshot = await getDocs(q);
  const issuesSnapshot = await getDocs(querySnapshot);
  const issuesData = issuesSnapshot.data().filter((issue) => issue.organizationId === orgId);

  return issuesData;
};
