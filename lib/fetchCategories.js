import { fetchInspections } from "@/lib/fetchInspections";
import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";

export const fetchCategories = async () => {
  const orgId = await fetchOrganizationId();

  // Fetch only categories that match the organization
  const q = query(
    collection(db, "categories"),
    where("organizationId", "==", orgId)
  );

  const querySnapshot = await getDocs(q);
  const categoriesData = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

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
