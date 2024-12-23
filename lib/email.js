// lib/email.js
import nodemailer from 'nodemailer';

export const sendEmail = async (to, subject, htmlContent, cc = []) => {
  const transporter = nodemailer.createTransport({
    host: "das104.truehost.cloud",
    port: 465,
    secure: true,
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
      html: htmlContent,  // Add this line to send HTML emails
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
