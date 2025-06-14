import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from './fetchOrganizationId';

const supabase = createClient();

export const fetchIncidents = async () => {
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('ReportedIncident')
    .select('*')
    .eq('organizationId', orgId)
    .order('serialNumber', { ascending: false });

  if (error) {
    console.error('Error fetching incidents:', error);
    return [];
  }

  return data;
};
