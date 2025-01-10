import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchLocations = async () => {
  const orgId = await fetchOrganizationId()
  const querySnapshot = await getDocs(collection(db, "locations"));
  const locationsData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
  .filter((location) => location.organizationId === orgId);

  return locationsData;
};
