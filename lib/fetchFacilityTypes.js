import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from "./fetchOrganizationId";

const supabase = createClient();

export const fetchFacilityTypes = async () => {
  try {
    const orgId = await fetchOrganizationId();

    const { data, error } = await supabase
      .from('FacilityType')
      .select('*')
      .eq('organizationId', orgId);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error("Error fetching facility types:", error);
    return [];
  }
};

