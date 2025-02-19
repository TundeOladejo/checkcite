import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";

export const fetchUsers = async () => {
  const orgId = await fetchOrganizationId();
  const querySnapshot = await getDocs(collection(db, "invites"));
  const usersData = querySnapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((user) => user.organizationId === orgId);

  return usersData;
};
