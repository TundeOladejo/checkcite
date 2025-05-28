import { db } from './firebase';
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchAssignees = async () => {
  const orgId = await fetchOrganizationId();
  const querySnapshot = await getDocs(collection(db, "invites"));

  const invitesData = querySnapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((invite) => invite.organizationId === orgId && invite.role === "inspector");

  return invitesData;
};
