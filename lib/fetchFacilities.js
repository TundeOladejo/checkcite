import { supabase } from "@/lib/supabaseClient"; // import supabase client
import { fetchOrganizationId } from './fetchOrganizationId'; // fetch organization ID

export const fetchFacilities = async () => {
  const orgId = await fetchOrganizationId(); // Get the organization ID

  // Fetch facilities from Supabase
  const { data: facilitiesData, error } = await supabase
    .from('Facility')  // Query the 'facilities' table
    .select('*')  // Select all columns from the facilities table
    .eq('organizationId', orgId);  // Filter by organizationId

  if (error) {
    console.error('Error fetching facilities:', error.message);
    return []; // Return an empty array if there's an error
  }

  return facilitiesData; // Return the fetched facilities
};
