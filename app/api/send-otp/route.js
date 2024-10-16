import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin'; // Import the Firestore instance from the Firebase Admin SDK

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

async function sendOtpToEmail(email, otp) {
  const mailOptions = {
    from: process.env.EMAIL_USERNAME,
    to: email,
    subject: 'Your OTP Code',
    text: `Your OTP code is ${otp}. It will expire in 10 minutes.`,
    html: `<p>Your OTP code is <strong>${otp}</strong>. It will expire in 10 minutes.</p>`,
  };
  await transporter.sendMail(mailOptions);
}

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ error: 'Email and OTP are required.' }, { status: 400 });
    }

    // Send the OTP to the user's email
    await sendOtpToEmail(email, otp);

    // Store the OTP in Firestore with an expiration time of 10 minutes
    const expirationTime = new Date();
    expirationTime.setMinutes(expirationTime.getMinutes() + 10);

    // Check if the document for this email already exists
    const otpDocRef = db.collection('otps').doc(email);
    const doc = await otpDocRef.get();

    if (!doc.exists) {
      // If the document doesn't exist, create and set it
      await otpDocRef.set({
        email,
        otp,
        expiresAt: expirationTime,
        createdAt: new Date(),
      });
    } else {
      // Update the OTP if the document already exists
      await otpDocRef.update({
        otp,
        expiresAt: expirationTime,
        updatedAt: new Date(),
      });
    }

    return NextResponse.json({ message: 'OTP sent and stored successfully!' }, { status: 200 });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return NextResponse.json({ error: 'Failed to send OTP.' }, { status: 500 });
  }
}
