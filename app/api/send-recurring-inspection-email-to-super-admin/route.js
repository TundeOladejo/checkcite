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
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1); // Subtract one day to get the previous day
        const yesterdayDate = yesterday.toISOString().split('T')[0]; // Format it as YYYY-MM-DD

        // Step 1: Query for inspections from the previous day
        const { data: inspections, error: inspectionError } = await supabase
            .from('Inspection')
            .select('assignee, serialNumber, facility->name, schedule, organizationId')
            .eq('schedule', yesterdayDate)
            .eq('status', 'queued');

        if (inspectionError) {
            console.error('Error fetching inspections:', inspectionError.message);
            return new Response(
                JSON.stringify({ message: inspectionError.message }),
                { status: 500 }
            );
        }

        const missedAssignees = inspections
            .filter((inspection) => {
                // Assuming you have some way of knowing if the inspection was missed. If not, you can filter based on a status.
                // For now, let's assume the inspection is missed if no other property indicates it was completed
                return !inspection.completed; // You can modify this condition based on your actual schema.
            })
            .map((inspection) => inspection.assignee.name); // Collect the emails of assignees who missed the inspection

        if (missedAssignees.length === 0) {
            return new Response(
                JSON.stringify({ message: 'No missed inspections for the previous day.' }),
                { status: 200 }
            );
        }

        // Step 2: Get all super-admins from the Invite table
        const { data: superAdmins, error: inviteError } = await supabase
            .from('Invite')
            .select('email, organizationId')
            .eq('role', 'super-admin'); // Get all super-admins

        if (inviteError) {
            console.error('Error fetching admins:', inviteError.message);
            return new Response(
                JSON.stringify({ message: inviteError.message }),
                { status: 500 }
            );
        }

        // Step 3: Filter super-admins whose organizationId matches the inspections
        const superAdminEmails = superAdmins
            .filter((admin) =>
                inspections.some((inspection) => inspection.organizationId === admin.organizationId)
            )
            .map((admin) => admin.email); // Get the email addresses of the super-admins

        if (superAdminEmails.length === 0) {
            return new Response(
                JSON.stringify({ message: 'No super-admins for the matching organization.' }),
                { status: 200 }
            );
        }

        // Step 4: Prepare the email content
        const subject = 'Missed Inspections Notification';
        const body = `
      Hello,

      The following assignees missed their inspections scheduled for ${yesterdayDate}:

      ${missedAssignees.join('\n')}

      Please review and take the necessary actions.

      Best regards,
      CheckCite Team
    `;

        // Step 5: Send email to super-admins
        const transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST,
            port: Number(process.env.MAIL_PORT),
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS,
            },
        });

        const emailPromises = superAdminEmails.map((recipient) =>
            transporter.sendMail({
                from: '"CheckCite" <test@checkcite.ng>', // Your "From" email
                to: recipient,
                subject,
                text: body,
            })
        );

        await Promise.all(emailPromises);

        return new Response(
            JSON.stringify({
                message: 'Emails sent successfully to super-admins.',
                count: superAdminEmails.length,
                missedAssignees, // Return the list of missed assignees
            }),
            { status: 200 }
        );
    } catch (error) {
        console.error('Error sending emails:', error);
        return new Response(
            JSON.stringify({ message: 'Error sending emails', error: error.message }),
            { status: 500 }
        );
    }
}
