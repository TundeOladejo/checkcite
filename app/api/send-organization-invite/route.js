import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createServerClient } from "@supabase/ssr";
import { v4 as uuidv4 } from "uuid";

export async function POST(req) {
  // Initialize Supabase client with service role key
  const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        cookies: {
          get: (name) => req.cookies.get(name)?.value,
          set: () => {},
          remove: () => {},
        },
      }
    );

  try {
    const body = await req.json();
    const { email, role, organizationName } = body;
    const password = generatePassword();

    // 1. Create auth user in Supabase
    const { data: userData, error: authError } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: { role }
    });

    if (authError) throw authError;

    // 2. Handle organization (create new or use existing)
    let organizationId;
    if (body.organizationId) {
      organizationId = body.organizationId;
    } else {
      organizationId = uuidv4();
      const { error: orgError } = await supabase
        .from('Organization')
        .insert({
          organizationId: organizationId,
          organizationName: organizationName,
          email: email,
          role: role,
          createdAt: new Date().toISOString(),
          userId: userData.user.id
        });

      if (orgError) throw orgError;
    }

    // 3. Save invite details to Supabase
    const { error: inviteError } = await supabase
      .from('Invite')
      .insert({
        email: email,
        role: role,
        userId: userData.user.id,
        organizationId: organizationId,
        organizationName: organizationName,
        createdAt: new Date().toISOString()
      });

    if (inviteError) throw inviteError;

    // 4. Send invitation email (unchanged from your original)
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"Checkcite" ${process.env.EMAIL_USERNAME}`,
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
      { error: "Error creating user or sending email", details: error.message },
      { status: 500 }
    );
  }
}

// Password generator remains the same
function generatePassword() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let password = "";
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}