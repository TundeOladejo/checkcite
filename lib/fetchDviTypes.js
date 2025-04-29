import { db } from './firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchDviTypes = async () => {
  const orgId = await fetchOrganizationId();

  const q = query(
    collection(db, "dviTypes"),
    where("organizationId", "==", orgId)
  );

  const querySnapshot = await getDocs(q);
  
  const dviData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return dviData;
};
