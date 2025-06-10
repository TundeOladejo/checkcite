import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

// Create Supabase client with your service role key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Supabase URL or Service Role Key is missing');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('Inspection')
      .select('assignee, serialNumber, facility->name, schedule') // Changed to select the full 'assignee'
      .eq('schedule', today);

    if (error) {
      console.error('Error fetching inspections:', error.message);
      return new Response(JSON.stringify({ message: error.message }), {
        status: 500,
      });
    }

    const count = data ? data.length : 0;

    if (count === 0) {
      return new Response(
        JSON.stringify({ message: 'No inspections scheduled today.', count }),
        {
          status: 200,
        }
      );
    }

    // Print out the entire assignee field to check its structure
    console.log('Fetched Data:', JSON.stringify(data, null, 2));

    // ✅ Mailtrap transporter config
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    // Gather email addresses for response
    const emailAddresses = [];


    const emailPromises = data
      .filter((inspection) => {
        const assignee = inspection.assignee;
        if (assignee?.name && assignee.name.includes('@')) {
          emailAddresses.push(assignee.name);  // Add valid email to the list
          return true;
        }
        return false;
      })
      .map((inspection) => {
        const recipient = inspection.assignee.name;
        const subject = `CheckCite Reminder: Inspection Scheduled Today`;
        const body = `Hi,
        

This is a reminder from CheckCite.

You have an inspection scheduled today (${inspection.serialNumber}) at ${inspection.facility?.name} facility.

Please proceed as required.

Best regards,  
CheckCite Team`;

        return transporter.sendMail({
          from: '"CheckCite" <test@checkcite.ng>', // Test email in Mailtrap
          to: recipient,
          subject,
          text: body,
        });
      });

    await Promise.all(emailPromises);

    // Include the email addresses in the response message
    return new Response(
      JSON.stringify({
        message: 'Emails sent successfully (via Mailtrap).',
        count,
        emailAddresses, // Return the list of email addresses processed
      }),
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error sending emails:', error);
    return new Response(
      JSON.stringify({ message: 'Error sending emails', error: error.message }),
      { status: 500 }
    );
  }
}
