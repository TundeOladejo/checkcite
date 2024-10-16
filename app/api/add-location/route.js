// pages/api/addLocation.js
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { address, state } = req.body;
      const docRef = await addDoc(collection(db, 'locations'), {
        address,
        state,
      });
      res.status(201).json({ id: docRef.id, address, state });
    } catch (error) {
      console.error('Error adding document: ', error);
      res.status(500).json({ error: 'Failed to add location' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
