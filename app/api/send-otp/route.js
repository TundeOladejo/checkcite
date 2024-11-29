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
    subject: 'Your OTP Code for Secure Access',
    html: `
        <div style="background-color: #EEEDEE; max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333;">
          <div style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #C9B2B2;">
            <img src="${process.env.IMAGE_URL}/check.png" width="75" height="70" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
          </div>

          <div style="line-height: 1.6; font-size: 16px; padding-top: 20px">
            <p>Hello User,</p>
            <p>Your One-Time Password (OTP) is: <strong>${otp}</strong>. Please use this code to complete your verification process. The OTP is valid for the next 10 minutes</p>
            <br>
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
