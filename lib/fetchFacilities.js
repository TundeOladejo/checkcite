import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";

export const fetchLocations = async () => {
  const facilitiesCollection = collection(db, "facilities");
  const locationsSnapshot = await getDocs(facilitiesCollection);
  const facilitiesData = locationsSnapshot.docs.map(doc => ({
    value: doc.id,
    name: doc.data().email,
  }));

  return facilitiesData;
};
