// app/api/send-daily-email/route.js
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client (You can uncomment it if you need to fetch emails from the Supabase table)
// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL,
//   process.env.SUPABASE_SERVICE_ROLE_KEY
// );

export async function GET(req) {
  try {
    // Set up the Mailtrap transporter to use Zoho SMTP
    const transporter = nodemailer.createTransport({
      host: "smtp.zoho.com",    // Zoho SMTP host
      port: 465,                // SSL port (you can also try port 587 for TLS)
      secure: true,             // Use SSL
      auth: {
        user: process.env.EMAIL_USERNAME,   // Your Zoho email address
        pass: process.env.EMAIL_PASSWORD,   // Your Zoho app-specific password
      },
    });

    // Example: hardcoded email (You can fetch emails dynamically from Supabase here)
    const email = "sniyokratos@gmail.com";

    if (email) {
      await transporter.sendMail({
        from: `"CheckCite" <${process.env.EMAIL_USERNAME}>`,  // sender email
        to: email,                                         // recipient email
        subject: 'Your Daily CheckCite Report',
        text: 'Here is your daily update from CheckCite. Have a great day!',
      });
    }

    return new Response(
      JSON.stringify({ message: 'Emails sent successfully.' }),
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ message: 'Error sending emails', error: err.message }),
      { status: 500 }
    );
  }
}
