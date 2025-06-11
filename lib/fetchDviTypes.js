import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from './fetchOrganizationId';

const supabase = createClient();

export const fetchDviTypes = async () => {
  const orgId = await fetchOrganizationId();

  // Fetch inspections with filtering and ordering in a single query
  const { data, error } = await supabase
    .from('DviType')
    .select('*')
    .eq('organizationId', orgId)  // Filter by organizationId directly in the query
    .order('serialNumber', { ascending: false });

  if (error) {
    console.error('Error fetching dvi types:', error);
    return [];
  }

  return data || [];
};