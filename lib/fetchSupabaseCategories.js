import { supabase } from '@/lib/supabase'; // Ensure this path is correct
import { fetchSupabaseInspections } from "@/lib/fetchSupabaseInspections";
import { fetchOrganizationId } from "./fetchOrganizationId";

export const fetchSupabaseCategories = async () => {
  const orgId = await fetchOrganizationId();

  // Fetch categories from Supabase
  const { data: categoriesData, error } = await supabase
    .from("Category")
    .select("*")
    .eq("organizationId", orgId);

  if (error) {
    console.error("Error fetching category:", error.message);
    throw error;
  }

  // Fetch inspections (assumes it returns Supabase-style data already)
  const inspections = await fetchSupabaseInspections();

  // Count inspections per category
  const categoryCounts = categoriesData.map((category) => {
    const count = inspections.filter(
      (inspection) => inspection.category === category.value
    ).length;

    return {
      ...category,
      inspectionCount: count,
    };
  });

  return categoryCounts;
};