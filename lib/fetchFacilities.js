// import { db } from './firebase';
// import { collection, getDocs } from "firebase/firestore";
// import { fetchOrganizationId } from './fetchOrganizationId';

// export const fetchFacilities = async () => {
//   const orgId = await fetchOrganizationId()
//   const querySnapshot = await getDocs(collection(db, "facilities"));
//   const facilitiesData = querySnapshot.docs.map((doc) => ({
//     id: doc.id,
//     ...doc.data(),
//   }))
//   .filter((facility) => facility.organizationId === orgId);

//   return facilitiesData;
// };


import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from "./fetchOrganizationId";

const supabase = createClient();

export const fetchFacilities = async () => {
  try {
    const orgId = await fetchOrganizationId();

    const { data, error } = await supabase
      .from('Facility')
      .select('*')
      .eq('organizationId', orgId);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error("Error fetching facilities:", error);
    return [];
  }
};
