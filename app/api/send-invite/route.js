import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import admin from "firebase-admin";
import { db } from "@/lib/firebaseAdmin";

const auth = admin.auth();

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, role, facilities } = body;

    const password = generatePassword();

    // Create the user in Firebase Authentication
    const userRecord = await auth.createUser({
      email: email,
      password: password,
    });

    // Save the invite details to Firestore
    await db.collection("invites").add({
      email: email,
      role: role,
      facilities: facilities,
      userId: userRecord.uid,
      createdAt: new Date(),
    });

    // Send the invitation email with the password
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USERNAME,
      to: email,
      subject: "Invitation to Join CheckCITE",
      html: `
        <div style="background-color: #EEEDEE; max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333;">
          <div style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #C9B2B2;">
            <img src="${process.env.IMAGE_URL}/check.png" width="75" height="70" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
          </div>

          <div style="line-height: 1.6; font-size: 16px; padding-top: 20px">
            <p>Hello ${email},</p>
            <p>
              You’ve been added to CheckCITE as a <strong>${body.role}</strong>. Accept your invitation to unlock access and begin collaborating!
            </p>
            <p>
              Your password is:</strong> ${password}
            </p>
            <p>To log in, please click the button below:</p>
             <a href="${process.env.LOGIN_URL}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; border-radius: 5px;">Log in</a>
            <p>
              Best regards,<br>
              <strong>The CheckCITE Team</strong>
            </p>
          </div>

          <div style="background-color: #EEEDEE; margin-top:10px; padding: 20px; display: block; color: #231F20; justify-content: center; text-align: center;">
              <p style="display: block; margin: 0 auto; text-align: center;">You are getting this message because you have signed up on CheckCITE.
              If you wish to unsubscribe from all future emails click here.</p>
              <p style="display: block; margin: 0 auto; text-align: center;">20 Marina Road | LG 100221 | Lagos State, Nigeria</p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { message: "User created, invite saved, and email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error creating user or sending email" },
      { status: 500 }
    );
  }
}

// Helper function to generate a random password
function generatePassword() {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let password = "";
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}
