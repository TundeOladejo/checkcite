import { supabase } from "@/lib/supabaseClient";
import { fetchInspections } from "@/lib/fetchInspections";
import { fetchOrganizationId } from "./fetchOrganizationId";

export const fetchCategories = async () => {
  const orgId = await fetchOrganizationId();

 
  const { data: categoriesData, error: categoryError } = await supabase
    .from("Category")
    .select("*")
    .eq("organizationId", orgId);

  if (categoryError) {
    console.error("Error fetching categories:", categoryError);
    return [];
  }

  const inspections = await fetchInspections();

  const categoryCounts = categoriesData.map((category) => {
    const count = inspections.filter(
      (inspection) => inspection.category === category.value
    ).length;
    return { ...category, inspectionCount: count };
  });

  return categoryCounts;
};
