import { db } from './firebase';
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchAssignees = async () => {
  const orgId = await fetchOrganizationId();

  const invitesRef = collection(db, "invites");

  const q = query(
    invitesRef,
    where("organizationId", "==", orgId),
    where("role", "==", "inspector")
  );

  const querySnapshot = await getDocs(q);

  const invitesData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return invitesData;
};
