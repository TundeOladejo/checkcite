import { supabase } from "@/lib/supabaseClient";
import { fetchOrganizationId } from './fetchOrganizationId'; 

export const fetchAssignees = async () => {
  const orgId = await fetchOrganizationId(); 
  

  const { data: invitesData, error } = await supabase
    .from('Invite') 
    .select('*')  
    .eq('organizationId', orgId) 
    .eq('role', 'inspector');

  if (error) {
    console.error('Error fetching assignees:', error.message);
    return []; 
  }

  return invitesData; 
};
