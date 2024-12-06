// lib/email.js
import nodemailer from 'nodemailer';

export const sendEmail = async (to, subject, text, html = null, cc = []) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  try {
    const mailOptions = {
      from: `"Escalation Monitor" <${process.env.EMAIL_USERNAME}>`,
      to,
      subject,
      text,
      html,  // Add this line to send HTML emails
      cc: cc.length > 0 ? cc : undefined, // Only add CC if provided
    };

    // Send email
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    // Improved error handling
    console.error('Failed to send email:', error.message);
    if (error.response) {
      console.error('SMTP Response:', error.response);
    }
  }
};
