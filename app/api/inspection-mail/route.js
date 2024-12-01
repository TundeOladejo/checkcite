import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { assignee, dueDate } = body;

    const mailOptions = {
      from: process.env.EMAIL_USERNAME,
      to: assignee,
      subject: "New Inspection Task Assigned to You",
      // html: `
      //   <div style="background-color: #EEEDEE; max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333;">
      //     <div style="text-align: center; margin-bottom: 20px;">
      //       <img src="${process.env.IMAGE_URL}/checkDark.png" width="75" height="70" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
      //     </div>

      //     <div style="line-height: 1.6; font-size: 16px; padding-top: 20px">
      //       <p>Hi ${assignee},</p>
      //       <p>You’ve got a new assignment!</p>
      //       <p>A new inspection task has been assigned to you. Please log in to your dashboard to view the details and start the inspection</p>
      //         <p>Due date: <strong>${dueDate}</strong></p>
      //         <p>Thank you for your prompt attention.</p>
      //       <p>
      //         Best regards,<br>
      //         <strong>The CheckCITE Team</strong>
      //       </p>
      //     </div>

      //     <div style="background-color: #EEEDEE; margin-top:10px; padding: 20px; display: block; color: #231F20; justify-content: center; text-align: center;">
      //         <p style="display: block; margin: 0 auto; text-align: center;">You are getting this message because you have signed up on CheckCITE.
      //         If you wish to unsubscribe from all future emails click here.</p>
      //         <p style="display: block; margin: 0 auto; text-align: center;">20 Marina Road | LG 100221 | Lagos State, Nigeria</p>
      //     </div>
      //   </div>
      // `,
      html: `
      <div
        style="background-color: #FDE8F0; max-width: 600px; margin: 0 auto; font-family: Switzer, sans-serif; color: #231F20; padding-top: 40px">
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="${process.env.IMAGE_URL}/check.svg" width="70" height="75" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
        </div>

        <div style="max-width: 385px; margin: 0 auto; line-height: 1.6; font-size: 21px; padding-top: 20px">
            <div style="text-align: center; margin-bottom: 30px;">
                <p style="margin: 0px;">Hi <strong>${assignee}</strong>,</p>
                <p style="margin: 0px;">You’ve got a new assignment!</p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <img src="${process.env.IMAGE_URL}/task.svg" width="70" height="75" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
                <p>A new inspection task has been assigned to you.</p>
                <p><strong>Due date: ${dueDate}</strong></p>
                <hr>
                <p>Please log in to your dashboard to view the details and start the inspection.</p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 1px 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <p>Coming soon!</p>
                <div style="display: flex; justify-content: space-between; padding-bottom: 10px;">
                    <div
                        style="flex: 1; display: flex; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 1px 10px; gap: 10px; align-items: center; justify-content: center; text-align: center; margin-right: 5px;">
                        <img src="${process.env.IMAGE_URL}/appStore.svg" width="32" height="29" alt="checkCITE's logo"
                            style="display: block; margin: 0 auto;">
                        <p>Download on the <br> <strong>App Store</strong></p>
                    </div>
                    <div
                        style="flex: 1; display: flex; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 1px 10px; gap: 10px; align-items: center; justify-content: center; text-align: center; margin-left: 5px;">
                        <img src="${process.env.IMAGE_URL}/googlePlay.svg" width="32" height="29" alt="checkCITE's logo"
                            style="display: block; margin: 0 auto;">
                        <p>Available on <br> <strong>Google Play</strong></p>
                    </div>
                </div>

            </div>

            <div
                style="margin-top:10px; padding: 20px; display: block; color: #231F20; justify-content: center; text-align: center; font-size: 11px;">
                <p>You are getting this message because you
                    have signed up on CheckCITE. If you wish to unsubscribe from all future emails click here.</p>
                <p>20 Marina Road | LG 100221 | Lagos State,
                    Nigeria</p>
            </div>
        </div>
    </div>
      `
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
