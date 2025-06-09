import { createClient } from "@/lib/supabase/client";
import { fetchInspections } from "@/lib/fetchInspections";
import { fetchOrganizationId } from "./fetchOrganizationId";

const supabase = createClient();

export const fetchCategories = async () => {
  const orgId = await fetchOrganizationId();

  // Fetch categories from Supabase
  const { data: categoriesData, error } = await supabase
    .from("Category")
    .select("*")
    .eq("organizationId", orgId);

  if (error) {
    console.error("Error fetching categories:", error.message);
    return [];
  }

  const inspections = await fetchInspections();

  const categoryCounts = categoriesData.map((category) => {
    const count = inspections.filter(
      (inspection) => inspection.category === category.value
    ).length;
    return { ...category, inspectionCount: count };
  });

  console.log("categories", categoryCounts)

  return categoryCounts;
};
