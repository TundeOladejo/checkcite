import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';
import convertTimestampToISO from '@/utils/formatTimeStamp';
import { parseISO } from 'date-fns';

export const fetchVehicles = async () => {
  try {
    const orgId = await fetchOrganizationId();
    const querySnapshot = await getDocs(collection(db, "vehicles"));

    const vehiclesData = querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        const date = parseISO(data.createdAt); // Handles "YYYY-MM-DD" correctly
        const createdAt = date.toISOString();

        return {
          id: doc.id,
          createdAt,
          ...data,
        };
      })
      .filter((vehicle) => vehicle.organizationId === orgId);

    return vehiclesData;
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    return [];  // Return an empty array in case of error
  }
};
