import { db } from './firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchEscalations = async () => {
  const orgId = await fetchOrganizationId();

  const q = query(
    collection(db, "escalations"),
    where("organizationId", "==", orgId)
  );

  const escalationsSnapshot = await getDocs(q);
  const escalationsData = escalationsSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));

  return escalationsData;
};
