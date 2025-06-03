import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();

export async function GET() {
  try {
    // Get yesterday's date in YYYY-MM-DD format
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const snapshot = await db
      .collection('inspections')
      .where('schedule', '==', yesterdayStr)
      .where('status', '!=', 'Past Due') // optional safeguard
      .get();

    if (snapshot.empty) {
      return new Response(JSON.stringify({ message: 'No inspections scheduled yesterday.' }), {
        status: 200,
      });
    }

    const updatePromises = [];

    snapshot.forEach((doc) => {
      updatePromises.push(doc.ref.update({ status: 'Past Due' }));
    });

    await Promise.all(updatePromises);

    return new Response(
      JSON.stringify({ message: `Updated ${updatePromises.length} inspections to "Past Due".` }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating past due inspections:', error);
    return new Response(
      JSON.stringify({ message: 'Failed to update inspections', error: error.message }),
      { status: 500 }
    );
  }
}
