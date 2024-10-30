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
    const { assignee } = body;

    const mailOptions = {
      from: process.env.EMAIL_USERNAME,
      to: assignee,
      subject: "New Inspection Alert – Task Assigned",
      html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2 style="color: #D22779;">Hello ${assignee},</h2>
              <p>A new inspection task has been added to your list.</p>
              <p>Tap the link below to view details and begin:</p>
              <p>
                <a href="${process.env.LOGIN_URL}" style="background-color: #D22779; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">Start Inspection</a>
              </p>
              <p>Thank you for your prompt attention.</p>
            </div>
          `,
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
