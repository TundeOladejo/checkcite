import { db } from './firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchLocations = async () => {
  try {
    const orgId = await fetchOrganizationId();

    // Create a query to only fetch locations for the given organizationId
    const locationsRef = collection(db, "locations");
    const q = query(locationsRef, where("organizationId", "==", orgId));

    // Get the documents based on the query
    const querySnapshot = await getDocs(q);

    // Map over the query results and return them
    const locationsData = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return locationsData;
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw new Error("Unable to fetch locations.");
  }
};
