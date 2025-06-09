import { supabase } from '@/lib/supabase';
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchSupabaseFacilities = async () => {
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Facility')
    .select('*')
    .eq('organizationId', orgId); // filter on the server

  if (error) {
    console.error('Error fetching facilities:', error.message);
    throw error;
  }

  return data;
};