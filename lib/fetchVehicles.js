import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';
import convertTimestampToISO from '@/utils/formatTimeStamp';

export const fetchVehicles = async () => {
  const orgId = await fetchOrganizationId()
  const querySnapshot = await getDocs(collection(db, "vehicles"));
  const vehiclesData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    createdAt: convertTimestampToISO(doc.createdAt),
    ...doc.data(),
  }))
  .filter((vehicle) => vehicle.organizationId === orgId);
  console.log("vehiclesData", vehiclesData)

  return vehiclesData;
};
