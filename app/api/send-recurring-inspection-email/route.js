import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

// Create Supabase client with service role key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error("Supabase URL or Service Role Key is missing");
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("Inspection")
      .select("assignee, serialNumber, facility, schedule") // Changed to select the full 'assignee'
      .eq("schedule", today);

    if (error) {
      console.error("Error fetching inspections:", error.message);
      return new Response(JSON.stringify({ message: error.message }), {
        status: 500,
      });
    }

    const count = data ? data.length : 0;

    if (count === 0) {
      return new Response(
        JSON.stringify({ message: "No inspections scheduled today.", count }),
        {
          status: 200,
        }
      );
    }

    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const emailAddresses= [];

    const emailPromises = data
      .filter((inspection) => {
        const assignee = inspection.assignee;
        if (assignee?.name && assignee.name.includes("@")) {
          emailAddresses.push(assignee.name); // Add valid email to the list
          return true;
        }
        return false;
      })
      .map((inspection) => {
        const recipient = inspection.assignee.name;
        const serialNumber = inspection.serialNumber;
        const schedule = inspection.schedule;
        const facilityName = inspection.facility.name || "Unknown Facility";

        emailAddresses.push(recipient);

        const eventName = `New Inspection Task - ${serialNumber}`;
        const eventDescription = "New task assigned for inspection.";
        const startDate = new Date(schedule);
        startDate.setHours(9, 0, 0, 0);
        const endDate = new Date(startDate);
        endDate.setHours(17, 0, 0, 0);

        const start = startDate.toISOString().replace(/[-:]/g, "").split(".")[0];
        const end = endDate.toISOString().replace(/[-:]/g, "").split(".")[0];

        const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
CALSCALE:GREGORIAN
BEGIN:VEVENT
DTSTART:${start}
DTEND:${end}
SUMMARY:${eventName}
DESCRIPTION:${eventDescription}
STATUS:CONFIRMED
SEQUENCE:0
BEGIN:VALARM
TRIGGER:-PT15M
DESCRIPTION:Reminder
ACTION:DISPLAY
END:VALARM
END:VEVENT
END:VCALENDAR`;

        const calendarAttachment = {
          filename: "reminder.ics",
          content: icsContent,
          contentType: "text/calendar",
        };

        const subject = `CheckCite Reminder: Inspection Scheduled Today - ${serialNumber}`;
        const username = recipient.split("@")[0];

        const html = `
        <div style="background-color: #FDE8F0; max-width: 600px; margin: 0 auto; font-family: sans-serif; color: #231F20; padding: 20px;">
          <div style="text-align: center;">
            <img src="${process.env.IMAGE_URL}/checkMail.png" width="70" alt="CheckCITE logo" />
            <h2>Hi ${username},</h2>
            <p>You’ve got a new inspection assignment!</p>
          </div>
          <div style="background-color: #fff; padding: 15px; border-radius: 8px; margin-top: 20px;">
            <p><strong>Facility:</strong> ${facilityName}</p>
            <p><strong>Scheduled Date:</strong> ${schedule}</p>
            <p><a href="data:text/calendar;base64,${Buffer.from(icsContent).toString("base64")}" download="reminder.ics">📅 Add to Calendar</a></p>
            <a href="${process.env.INSPECTIONS_URL}" style="display:inline-block; margin-top:10px; padding:10px 20px; background:#D32879; color:#fff; text-decoration:none; border-radius:5px;">View in Dashboard</a>
          </div>
        </div>`;

        return transporter.sendMail({
          from: `"CheckCITE" <${process.env.EMAIL_USERNAME}>`,
          to: recipient,
          subject,
          html,
          attachments: [calendarAttachment],
        });
      });

    await Promise.all(emailPromises);

    return Response.json({
      message: "Emails sent successfully",
      count: data.length,
      emailAddresses,
    });
  } catch (error) {
    console.error("Error sending emails:", error);
    return Response.json(
      { message: "Error sending emails", error: error.message },
      { status: 500 }
    );
  }
}
