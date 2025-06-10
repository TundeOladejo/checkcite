import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Supabase environment variables are missing.');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function GET() {
  try {
    // Get yesterday's date in YYYY-MM-DD format
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Fetch inspections from yesterday that are not already "Past Due"
    const { data: inspections, error } = await supabase
      .from('Inspection')
      .select('id')
      .eq('schedule', yesterdayStr)
      .neq('status', 'Past Due');

    if (error) {
      console.error('Error fetching inspections:', error.message);
      return new Response(JSON.stringify({ message: 'Failed to fetch inspections', error: error.message }), {
        status: 500,
      });
    }

    if (!inspections || inspections.length === 0) {
      return new Response(JSON.stringify({ message: 'No inspections scheduled yesterday to update.' }), {
        status: 200,
      });
    }

    const idsToUpdate = inspections.map((i) => i.id);

    // Bulk update status to "Past Due"
    const { error: updateError } = await supabase
      .from('Inspection')
      .update({ status: 'Past Due' })
      .in('id', idsToUpdate);

    if (updateError) {
      console.error('Error updating inspections:', updateError.message);
      return new Response(JSON.stringify({ message: 'Failed to update inspections', error: updateError.message }), {
        status: 500,
      });
    }

    return new Response(
      JSON.stringify({ message: `Updated ${idsToUpdate.length} inspections to "Past Due".` }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(JSON.stringify({ message: 'Unexpected error', error: error.message }), {
      status: 500,
    });
  }
}
