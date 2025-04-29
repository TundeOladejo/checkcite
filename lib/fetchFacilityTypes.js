import { db } from './firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchFacilityTypes = async () => {
  const orgId = await fetchOrganizationId();

  const q = query(
    collection(db, "facilityTypes"),
    where("organizationId", "==", orgId)
  );

  const querySnapshot = await getDocs(q);

  const facilitiesData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return facilitiesData;
};
