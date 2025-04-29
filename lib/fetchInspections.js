import { db } from './firebase';
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchInspections = async () => {
  const orgId = await fetchOrganizationId();
  const inspectionsCollection = collection(db, "inspections");

  const q = query(
    inspectionsCollection,
    where("organizationId", "==", orgId),
    orderBy("serialNumber", "desc")
  );

  const querySnapshot = await getDocs(q);

  const inspectionsData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return inspectionsData;
};
