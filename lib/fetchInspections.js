import { db } from './firebase';
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchInspections = async () => {
  const orgId = await fetchOrganizationId();

  const inspectionsRef = collection(db, "inspections");
  const inspectionsQuery = query(inspectionsRef, orderBy("createdAt", "desc")); // sort by inspectionDate descending

  const querySnapshot = await getDocs(inspectionsQuery);

  const inspectionsData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
  .filter((inspection) => inspection.organizationId === orgId);

  return inspectionsData;
};
