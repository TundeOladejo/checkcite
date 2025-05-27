import { supabase } from './supabaseClient';
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchInspections = async () => {
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Inspection')
    .select('*')
    .eq('organizationId', orgId)
    .order('createdAt', { ascending: false });  

  if (error) {
    console.error("Error fetching inspections:", error);
    return [];
  }

  return data;
};