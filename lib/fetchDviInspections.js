import { db } from './firebase';
import { collection, getDocs, query, orderBy, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchDviInspections = async () => {
  const orgId = await fetchOrganizationId();
  const inspectionsCollection = collection(db, "dviInspections");

  // Query with both where and orderBy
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
