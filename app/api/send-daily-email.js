// app/api/send-daily-email/route.js
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function GET(req) {
  try {
    const { data: users, error } = await supabase.from('users').select('email');

    if (error) {
      throw error;
    }

    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: process.env.MAIL_PORT,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    for (const user of users) {
      await transporter.sendMail({
        from: `"CheckCite" <${process.env.EMAIL_USERNAME}>`,
        to: user.email,
        subject: 'Your Daily CheckCite Report',
        text: 'Here is your daily update from CheckCite. Have a great day!',
      });
    }

    return new Response(JSON.stringify({ message: 'Emails sent successfully.' }), {
      status: 200,
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ message: 'Error sending emails', error: err.message }),
      {
        status: 500,
      }
    );
  }
}
