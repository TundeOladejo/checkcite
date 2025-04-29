import { db } from './firebase';
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchIssues = async () => {
  const orgId = await fetchOrganizationId();
  const issuesCollection = collection(db, "issues");
  const q = query(issuesCollection, orderBy("serialNumber", "desc"));
  
  // Fetch the documents once
  const querySnapshot = await getDocs(q);
  
  // Filter the documents based on the organizationId
  const issuesData = querySnapshot.docs
    .map(doc => doc.data()) // Get the data from each document
    .filter((issue) => issue.organizationId === orgId); // Filter by organizationId

  return issuesData;
};
