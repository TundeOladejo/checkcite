import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import nodemailer from 'nodemailer';

if (!getApps().length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0];

    const snapshot = await db
      .collection('inspections')
      .where('schedule', '==', today)
      .get();

    if (snapshot.empty) {
      return new Response(JSON.stringify({ message: 'No inspections scheduled today.' }), {
        status: 200,
      });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.zoho.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const emailPromises = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const recipient = data?.assignee?.name;

      if (recipient && recipient.includes('@')) {
        const subject = `CheckCite Reminder: Inspection Scheduled Today`;
        const body = `Hi,
        This is a reminder from CheckCite.

        You have an inspection scheduled today (${data.serialNumber}) at ${data.facility?.name}.

        Please proceed as required.

        Best regards,  
        CheckCite Team`;
        emailPromises.push(
          transporter.sendMail({
            from: `"CheckCite" <${process.env.EMAIL_USERNAME}>`,
            to: recipient,
            subject,
            text: body,
          })
        );
      }
    });

    await Promise.all(emailPromises);

    return new Response(JSON.stringify({ message: 'Emails sent successfully.' }), {
      status: 200,
    });
  } catch (error) {
    console.error('Error sending emails:', error);
    return new Response(
      JSON.stringify({ message: 'Error sending emails', error: error.message }),
      { status: 500 }
    );
  }
}
