import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchFacilityTypes = async () => {
  const orgId = await fetchOrganizationId()
  const querySnapshot = await getDocs(collection(db, "facilityTypes"));
  const facilitiesData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
  .filter((facilityType) => facilityType.organizationId === orgId);

  return facilitiesData;
};
