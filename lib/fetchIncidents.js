import { db } from './firebase';
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchIncidents = async () => {
  const orgId = await fetchOrganizationId();
  const incidentsCollection = collection(db, "reportedIncidents");
  const q = query(incidentsCollection, orderBy("serialNumber", "desc"));
  const querySnapshot = await getDocs(q);  // Get the snapshot directly

  // Extract and filter data from the querySnapshot
  const incidentsData = querySnapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))  // Combine id with data
    .filter((incident) => incident.organizationId === orgId);  // Filter by organizationId

  return incidentsData;
};
