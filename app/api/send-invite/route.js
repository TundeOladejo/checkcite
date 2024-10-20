import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import admin from 'firebase-admin';
import { db } from '@/lib/firebaseAdmin';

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
    await db.collection('invites').add({
      email: email,
      role: role,
      facilities: facilities,
      userId: userRecord.uid,
      createdAt: new Date(),
    });

    // Send the invitation email with the password
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
        from: process.env.EMAIL_USERNAME,
        to: email,
        subject: 'Your New Account Details',
        html: `
          <div style="font-family: Arial, sans-serif; color: #333;">
            <h2>Welcome to CheckCITE!</h2>
            <p>Your account has been created with the role of <strong>${body.role}</strong>.</p>
            <p><strong>Your password:</strong> ${password}</p>
            <p>To log in, please click the button below:</p>
            <a href="${process.env.LOGIN_URL}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; border-radius: 5px;">Log in</a>
            <p>If the button doesn't work, copy and paste this URL into your browser:</p>
            <p><a href="${process.env.LOGIN_URL}">${process.env.LOGIN_URL}</a></p>
            <p>Thank you for joining CheckCITE!</p>
            <p>The CheckCITE Team</p>
          </div>
        `,
    };


    await transporter.sendMail(mailOptions);

    return NextResponse.json({ message: 'User created, invite saved, and email sent successfully' }, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ error: 'Error creating user or sending email' }, { status: 500 });
  }
}

// Helper function to generate a random password
function generatePassword() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let password = '';
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}
