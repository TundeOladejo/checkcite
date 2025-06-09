import { supabase } from './supabase'; // Adjust path as needed
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchSupabaseAssignees = async () => {
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Invite')
    .select('*')
    .eq('organizationId', orgId)
    .eq('role', 'inspector');

  if (error) {
    console.error('Error fetching assignees:', error.message);
    throw error;
  }

  return data;
};
