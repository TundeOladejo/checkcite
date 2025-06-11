import { createClient } from "@/lib/supabase/client";
import { fetchOrganizationId } from './fetchOrganizationId';

export const fetchAssignees = async () => {
  const supabase = createClient();
  const orgId = await fetchOrganizationId();

  const { data, error } = await supabase
    .from('Invite')
    .select('*')
    .eq('organizationId', orgId)
    .eq('role', 'inspector');

  if (error) {
    console.error('Error fetching assignees:', error.message);
    return [];
  }

  return data.map((invite) => ({
    id: invite.id,
    ...invite,
  }));
};
