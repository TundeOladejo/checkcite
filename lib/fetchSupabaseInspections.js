import { supabase } from '@/lib/supabase'; // Ensure the path is correct
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchSupabaseInspections = async () => {
  const orgId = await fetchOrganizationId();

  // Fetch inspections from Supabase ordered by createdAt descending
  const { data, error } = await supabase
    .from('Inspection')
    .select('*')
    .eq('organizationId', orgId)
    .order('createdAt', { ascending: false });

  if (error) {
    console.error('Error fetching inspections:', error.message);
    throw error;
  }

  return data;
};
