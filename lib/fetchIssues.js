import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from './fetchOrganizationId';

const supabase = createClient();

export const fetchIssues = async () => {
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Issue')
    .select('*')
    .eq('organizationId', orgId)
    .order('serialNumber', { ascending: false });

  if (error) {
    console.error('Error fetching issues:', error.message);
    return [];
  }

  console.log("dataIssues", data)

  return data;
};
