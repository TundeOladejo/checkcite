// lib/email.js
import nodemailer from 'nodemailer';

export const sendEmail = async (to, subject, text, cc = []) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: `"Escalation Monitor" <${process.env.EMAIL_USERNAME}>`,
    to,
    cc,
    subject,
    text,
  });
};
