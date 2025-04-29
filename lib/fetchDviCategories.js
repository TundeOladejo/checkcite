import { fetchDviInspections } from "./fetchDviInspections";
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { fetchOrganizationId } from "./fetchOrganizationId";

export const fetchDviCategories = async () => {
  const orgId = await fetchOrganizationId();

  const q = query(
      collection(db, "dviCategories"),
      where("organizationId", "==", orgId)
    );

  // Fetch categories
  const querySnapshot = await getDocs(q);
  const categoriesData = querySnapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((category) => category.organizationId === orgId);

  // Fetch inspections
  const inspections = await fetchDviInspections();

  // Count inspections per category
  const categoryCounts = categoriesData.map((category) => {
    const count = inspections.filter(
      (inspection) => inspection.category === category.value
    ).length;
    return { ...category, inspectionCount: count };
  });

  return categoryCounts;
};

