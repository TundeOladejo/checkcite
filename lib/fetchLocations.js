import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from "./fetchOrganizationId";

const supabase = createClient();

export const fetchLocations = async () => {
  try {
    const orgId = await fetchOrganizationId();

    const { data, error } = await supabase
      .from('Location')
      .select('*')
      .eq('organizationId', orgId);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error("Error fetching locations:", error);
    return [];
  }
};
