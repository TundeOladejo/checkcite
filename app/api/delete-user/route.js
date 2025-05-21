// app/api/delete-user/route.js
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Never expose to client
);

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { uid } = body;

    if (!uid) {
      return new Response(JSON.stringify({ error: 'UID is required' }), { status: 400 });
    }

    const { error } = await supabaseAdmin.auth.admin.deleteUser(uid);

    if (error) {
      console.error('Supabase Auth Deletion Error:', error.message);
      return new Response(JSON.stringify({ error: 'Failed to delete user from Auth' }), { status: 500 });
    }

    return new Response(JSON.stringify({ message: 'User deleted from Auth' }), { status: 200 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
}
