import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";

export const fetchEscalations = async () => {
  const escalationsCollection = collection(db, "escalations");
  const escalationsSnapshot = await getDocs(escalationsCollection);
  const escalationsData = escalationsSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));

  return escalationsData;
};
