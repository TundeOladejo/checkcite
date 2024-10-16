import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";

export const fetchLocations = async () => {
  const locationsCollection = collection(db, "locations");
  const locationsSnapshot = await getDocs(locationsCollection);
  const locationsData = locationsSnapshot.docs.map(doc => ({
    value: doc.id,
    name: doc.data().address,
  }));

  return locationsData;
};
