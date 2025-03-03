// import { db } from './firebase';
// import { collection, getDocs } from "firebase/firestore";
// import { fetchOrganizationId } from './fetchOrganizationId';

// export const fetchCategories = async () => {
//   const orgId = await fetchOrganizationId()
//   const querySnapshot = await getDocs(collection(db, "categories"));
//   const categoriesData = querySnapshot.docs.map((doc) => ({
//     id: doc.id,
//     ...doc.data(),
//   }))
//   .filter((category) => category.organizationId === orgId);

//   return categoriesData;
// };

import { fetchInspections } from "@/lib/fetchInspections";
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";

export const fetchCategories = async () => {
  const orgId = await fetchOrganizationId();

  // Fetch categories
  const querySnapshot = await getDocs(collection(db, "categories"));
  const categoriesData = querySnapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((category) => category.organizationId === orgId);

  // Fetch inspections
  const inspections = await fetchInspections();

  // Count inspections per category
  const categoryCounts = categoriesData.map((category) => {
    const count = inspections.filter(
      (inspection) => inspection.category === category.value
    ).length;
    return { ...category, inspectionCount: count };
  });

  return categoryCounts;
};

