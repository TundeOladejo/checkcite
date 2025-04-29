import { db } from './firebase';
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchIncidents = async () => {
  const orgId = await fetchOrganizationId();

  const q = query(
    collection(db, "reportedIncidents"),
    where("organizationId", "==", orgId),
    orderBy("serialNumber", "desc")
  );

  const querySnapshot = await getDocs(q);

  const incidentsData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return incidentsData;
};
