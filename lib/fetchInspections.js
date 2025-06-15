import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from "./fetchOrganizationId";

const supabase = createClient();

export const fetchInspections = async () => {
  try {
    const orgId = await fetchOrganizationId();

    const { data, error } = await supabase
      .from('Inspection')
      .select('*')
      .eq('organizationId', orgId)
      .order('serialNumber', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error("Error fetching inspections:", error);
    return [];
  }
};
