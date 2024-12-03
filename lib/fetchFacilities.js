import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";

export const fetchFacilities = async () => {
  const facilitiesCollection = collection(db, "facilities");
  const facilitiesSnapshot = await getDocs(facilitiesCollection);
  const facilitiesData = facilitiesSnapshot.docs.map(doc => ({
    value: doc.id,
    name: doc.data().facilityName,
    type: doc.data().type,
    location: doc.data().location
  }));

  return facilitiesData;
};
