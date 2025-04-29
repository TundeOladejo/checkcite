import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from "./fetchOrganizationId";

const supabase = createClient();

export const fetchFacilities = async () => {
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Facility')
    .select('*')
    .eq('organizationId', orgId);

  if (error) {
    console.error('Error fetching facilities:', error);
    return [];
  }

  return data.map((facility) => ({
    ...facility,
    id: facility.id,
  }));
};
