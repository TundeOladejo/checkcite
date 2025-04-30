import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchInspections = async () => {
  const orgId = await fetchOrganizationId()
  const querySnapshot = await getDocs(collection(db, "inspections"));
  const inspectionsData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
  .filter((inspection) => inspection.organizationId === orgId);

  return inspectionsData;
};
