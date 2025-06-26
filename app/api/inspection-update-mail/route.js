import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { assignee, dueDate, serialNumber, previousAssignee, facilityName, inspectionType, inspectionID  } = body;

    const eventName = `New Inspection Task - ${serialNumber}`;
    const eventDescription = "New task assigned for inspection.";
    const dueDateObj = new Date(dueDate);
    let startDate = new Date(dueDateObj);

    // Shift to 9 AM if time is before 9
    if (startDate.getHours() < 9) {
      startDate.setHours(9, 0, 0, 0);
    }
    // Shift to 4 PM if time is after 5 PM (to keep it 1 hour long)
    else if (startDate.getHours() >= 17) {
      startDate.setHours(16, 0, 0, 0);
    } else {
      // Round minutes to nearest hour, or force to next hour if needed
      startDate.setMinutes(0, 0, 0);
    }

    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // +1 hour

    // Format dates to iCalendar format
    const start = startDate.toISOString().replace(/-|:|\.\d+/g, "");
    const end = endDate.toISOString().replace(/-|:|\.\d+/g, "");

    const icsContent = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nDTSTART:${start}\r\nDTEND:${end}\r\nSUMMARY:${eventName}\r\nDESCRIPTION:${eventDescription}\r\nSTATUS:CONFIRMED\r\nSEQUENCE:0\r\nBEGIN:VALARM\r\nTRIGGER:-PT15M\r\nDESCRIPTION:Reminder\r\nACTION:DISPLAY\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR`;

    const calendarAttachment = {
      filename: "reminder.ics",
      content: icsContent,
      contentType: "text/calendar",
    };

    const mailOptions = {
      from: `"Checkcite" ${process.env.EMAIL_USERNAME}`,
      to: `${assignee}, ${previousAssignee}`,
      subject: "Inspection Assignment Update – Action Required",
      html: `
      <div
        style="background-color: #FDE8F0; max-width: 600px; margin: 0 auto; font-family: Switzer, sans-serif; color: #231F20; padding-top: 40px">
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="${
              process.env.IMAGE_URL
            }/checkMail.png" width="70" height="75" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
        </div>

        <div style="max-width: 385px; margin: 0 auto; line-height: 1.6; font-size: 21px; padding-top: 20px">
            <div style="text-align: center; margin-bottom: 30px;">
                <p style="margin: 0px;">Dear <strong style="color: #231F20; text-decoration: none; text-transform: capitalize">${
                  assignee.split("@")[0]
                }</strong> and <strong style="color: #231F20; text-decoration: none; text-transform: capitalize">${
                  previousAssignee.split("@")[0]
                }</strong> ,</p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <img src="${
                  process.env.IMAGE_URL
                }/task.png" width="70" height="75" alt="task illustration" style="display: block; margin: 0 auto;">
                <p>We wanted to inform you that there has been a change in the assignment of an inspection on <strong>${facilityName}</strong>. Please find the updated details below:.</p>
                <hr>
                <p style="font-size: 18px; font-weight: 700;">Inspection Details:</p>
                <p><strong>Inspection ID: </strong>${inspectionID}</p>
                <p><strong>Facility: </strong>${facilityName}</p>
                <p><strong>Inspection Type: </strong>${inspectionType}</p>
                <p><strong>Scheduled Date: </strong>${dueDate}</p>
                <hr>
                <p style="font-size: 18px; font-weight: 700;">What This Means For You</p>
                <p><strong>${previousAssignee.split("@")[0]}: </strong>You are no longer assigned to this inspection. Thank you for your attention so far. No further action is required on your part.</p>
                <p><strong>${assignee.split("@")[0]}: </strong>You have been assigned to this inspection. Please log in to the system to review the details and complete the inspection.</p>
                <hr>
                <p><a style="color: #D32879;" href="data:text/calendar;base64,${Buffer.from(
                  icsContent
                ).toString(
                  "base64"
                )}" download="reminder.ics">Add to Calendar</a></p>
                <p>
                  <button style="background-color: #D32879; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                    <a style="color: white;" href="data:text/calendar;base64,${Buffer.from(
                      icsContent
                    ).toString(
                      "base64"
                    )}" download="reminder.ics">Add to Calendar</a>
                  </button>
                </p>
                <a href="${
                  process.env.INSPECTIONS_URL
                }" style="background-color: #D32879; color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; border-radius: 5px;">View</a>
                <p>If you have any questions or need further clarification, feel free to reach out.</p>
                <p>Happy Inspecting!</p>
                <p style="font-size: 18px; font-weight: 700;">From the Team @ CheckCITE</p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 1px 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <p>Coming soon!</p>
                <table style="width: 100%; padding-bottom: 10px; border-spacing: 5px;">
                    <tr>
                        <td style="width: 50%; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 10px; text-align: center;">
                            <img src="${
                              process.env.IMAGE_URL
                            }/appStore.png" width="32" height="29" alt="app store logo" style="display: block; margin: 0 auto;">
                            <p>Download on the <br> <strong>App Store</strong></p>
                        </td>
                        <td style="width: 50%; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 10px; text-align: center;">
                            <img src="${
                              process.env.IMAGE_URL
                            }/googlePlay.png" width="32" height="29" alt="google play logo" style="display: block; margin: 0 auto;">
                            <p>Available on <br> <strong>Google Play</strong></p>
                        </td>
                    </tr>
                </table>

            </div>

            <div
                style="margin-top:10px; padding: 20px; display: block; color: #231F20; justify-content: center; text-align: center; font-size: 11px;">
                <p>You are getting this message because you
                    have signed up on CheckCITE.</p>
                <p>20 Marina Road | LG 100221 | Lagos State,
                    Nigeria</p>
            </div>
        </div>
    </div>
      `,
      attachments: [calendarAttachment],
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { message: "Emails sent successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending emails:", error.response || error);
    return NextResponse.json(
      { message: "Failed to send emails. Please check the server logs." },
      { status: 500 }
    );
  }
}
