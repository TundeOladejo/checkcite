// app/api/deleteUser/route.js
import { auth, db } from '@/lib/firebaseAdmin';

export async function DELETE(request) {
  const { uid } = await request.json();

  try {
    // Delete user from Firebase Authentication
    await auth.deleteUser(uid);
    return new Response(JSON.stringify({ message: 'User and invite data deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error deleting user or invite data:', error);
    return new Response(JSON.stringify({ message: 'Failed to delete user or invite data', error }), { status: 500 });
  }
}
