import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchDviTypes = async () => {
  const orgId = await fetchOrganizationId()
  const querySnapshot = await getDocs(collection(db, "dviTypes"));
  const dviData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
  .filter((dviType) => dviType.organizationId === orgId);

  return dviData;
};
