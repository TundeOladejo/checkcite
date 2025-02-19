import { auth, db } from '@/lib/firebaseAdmin';

export async function DELETE(request) {
  try {
    // Parse the UID from the request body
    const { uid } = await request.json();

    if (!uid) {
      return new Response(JSON.stringify({ message: 'UID is required' }), { status: 400 });
    }

    // Delete user from Firebase Authentication
    await auth.deleteUser(uid);

    // Delete user data from Firestore (optional)
    const userDocRef = db.collection('invites').doc(uid); // Replace 'invites' with your Firestore collection name
    await userDocRef.delete();

    return new Response(JSON.stringify({ message: 'User and invite data deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error deleting user or invite data:', error);
    return new Response(JSON.stringify({ message: 'Failed to delete user or invite data', error: error.message }), { status: 500 });
  }
}