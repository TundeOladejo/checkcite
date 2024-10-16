import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import jwt from 'jsonwebtoken';

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ error: 'Email and OTP are required.' }, { status: 400 });
    }

    const otpDoc = await db.collection('otps').doc(email).get();

    if (!otpDoc.exists) {
      return NextResponse.json({ error: 'No OTP found for this email.' }, { status: 400 });
    }

    const { otp: storedOtp, expiresAt } = otpDoc.data();

    // Check if the OTP matches and is not expired
    if (storedOtp !== otp) {
      return NextResponse.json({ error: 'Invalid OTP.' }, { status: 400 });
    }

    const currentTime = new Date();
    if (currentTime > expiresAt.toDate()) {
      return NextResponse.json({ error: 'OTP has expired.' }, { status: 400 });
    }

    // Generate JWT token after successful OTP verification
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });

    return NextResponse.json({ message: 'OTP verified successfully!', token }, { status: 200 });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return NextResponse.json({ error: 'Failed to verify OTP.' }, { status: 500 });
  }
}
