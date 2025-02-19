import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import admin from "firebase-admin";
import { db } from "@/lib/firebaseAdmin";
import { v4 as uuidv4 } from "uuid";

const auth = admin.auth();

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, role, organizationName } = body;

    const password = generatePassword();

    // Create a unique organization ID (or retrieve it from the database if assigning to an existing org)
    let organizationId;
    if (body.organizationId) {
      organizationId = body.organizationId; // Use provided ID if user is being added to an existing organization
    } else {
      organizationId = uuidv4(); // Generate a new unique organization ID for new organizations
      // Optionally, save the organization in Firestore if creating a new one
      await db.collection("organizations").add({
        organizationId,
        organizationName: organizationName,
        email: email,
        role: role,
        createdAt: new Date(),
      });
    }

    // Create the user in Firebase Authentication
    const userRecord = await auth.createUser({
      email: email,
      password: password,
    });

    // Save the invite details to Firestore with the organizationId
    await db.collection("invites").add({
      email: email,
      role: role,
      userId: userRecord.uid,
      organizationId: organizationId, // Store the organization ID
      organizationName: organizationName,
      createdAt: new Date(),
    });

    // Send the invitation email with the password (email transport setup remains the same)
    const transporter = nodemailer.createTransport({
      host: "das104.truehost.cloud",
      port: 465,
      secure: true,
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
        <div
        style="background-color: #FDE8F0; max-width: 600px; margin: 0 auto; font-family: Switzer, sans-serif; color: #231F20; padding-top: 40px">
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="${
              process.env.IMAGE_URL
            }/checkMail.png" width="70" height="75" alt="checkCITE's logo"
                style="display: block; margin: 0 auto;">
        </div>

        <div style="max-width: 385px; margin: 0 auto; line-height: 1.6; font-size: 21px; padding-top: 20px">
            <div style="text-align: center; margin-bottom: 30px;">
                <p style="margin: 0px;">Hi <strong
                        style="color: #231F20; text-decoration: none; text-transform: capitalize">${
                          email.split("@")[0]
                        }</strong>,
                </p>
                <p style="margin: 0px; font-size: 16px;">You’ve been added to CheckCITE as a/an <strong>${
                  body.role
                }</strong> for ${organizationName} . Accept your invitation to unlock access and begin collaborating!</p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <img src="${
                  process.env.IMAGE_URL
                }/mailRead.png" width="70" height="75" alt="mail read illustration"
                    style="display: block; margin: 0 auto;">
                <p>Your login details are:</p>
                <p><strong>Email: ${email}</strong></p>
                <p><strong>Password: ${password}</strong></p>
                <hr>
                <p>To log in, please click the button below:</p>
             <a href="${
               process.env.LOGIN_URL
             }" style="background-color: #D32879; color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; border-radius: 5px;">Get Started</a>
            <p>
                <p></p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 1px 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <p>Coming soon!</p>
                <table style="width: 100%; padding-bottom: 10px; border-spacing: 5px;">
                    <tr>
                        <td
                            style="width: 50%; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 10px; text-align: center;">
                            <img src="${
                              process.env.IMAGE_URL
                            }/appStore.png" width="32" height="29" alt="app store logo"
                                style="display: block; margin: 0 auto;">
                            <p>Download on the <br> <strong>App Store</strong></p>
                        </td>
                        <td
                            style="width: 50%; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 10px; text-align: center;">
                            <img src="${
                              process.env.IMAGE_URL
                            }/googlePlay.png" width="32" height="29"
                                alt="google play logo" style="display: block; margin: 0 auto;">
                            <p>Available on <br> <strong>Google Play</strong></p>
                        </td>
                    </tr>
                </table>

            </div>

            <div
                style="margin-top:10px; padding: 20px; display: block; color: #231F20; justify-content: center; text-align: center; font-size: 11px;">
                <p>You are getting this message because you
                    have signed up on CheckCITE.</p>
                <p>20 Marina Road | LG 100221 | Lagos State,
                    Nigeria</p>
            </div>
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
