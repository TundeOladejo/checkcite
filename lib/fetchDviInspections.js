import { db } from './firebase';
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchDviInspections = async () => {
  const orgId = await fetchOrganizationId();
  const inspectionsCollection = collection(db, "dviInspections");

  // Create a query with orderBy
  const q = query(inspectionsCollection, orderBy("serialNumber", "desc"));

  const querySnapshot = await getDocs(q);
  const inspectionsData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
  .filter((inspection) => inspection.organizationId === orgId); // Filter after fetching

  return inspectionsData;
};
