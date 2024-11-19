import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";

export const fetchIssues = async () => {
  const issuesCollection = collection(db, "issues");
  const issuesSnapshot = await getDocs(issuesCollection);
  const issuesData = issuesSnapshot.data();

  return issuesData;
};
