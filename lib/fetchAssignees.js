// import { db } from './firebase';
// import { collection, getDocs } from "firebase/firestore";
// import { fetchOrganizationId } from './fetchOrganizationId';

// export const fetchAssignees = async () => {
//   const orgId = await fetchOrganizationId();
//   const querySnapshot = await getDocs(collection(db, "invites"));

//   const invitesData = querySnapshot.docs
//     .map((doc) => ({
//       id: doc.id,
//       ...doc.data(),
//     }))
//     .filter((invite) => invite.organizationId === orgId && invite.role === "inspector");

//   return invitesData;
// };


import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchAssignees = async () => {
  const supabase = createClient();
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Invite')
    .select('*')
    .eq('organizationId', orgId)
    .eq('role', 'inspector');

  if (error) {
    console.error('Error fetching assignees:', error.message);
    return [];
  }

  return data.map((invite) => ({
    id: invite.id,
    ...invite,
  }));
};
