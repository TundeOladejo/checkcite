import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

async function sendOtpToEmail(email, otp) {
  const mailOptions = {
    from: `"Checkcite" ${process.env.EMAIL_USERNAME}`,
    to: email,
    subject: "Your OTP Code for Secure Access",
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
                <p style="margin: 0px;">Hello <strong
                        style="color: #231F20; text-decoration: none; text-transform: capitalize">${
                          email.split("@")[0]
                        }</strong>,
                </p>
                <p style="margin: 0px; font-size: 16px;">Please use the code below to complete your verification process. The OTP is valid for the next 10 minutes</p>
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <img src="${
                  process.env.IMAGE_URL
                }/mailRead.png" width="70" height="75" alt="mail read illustration"
                    style="display: block; margin: 0 auto;">
                <p>Your One-Time Password (OTP) is:</p>
                <p style="font-size: 21px;"><strong>${otp}</strong></p>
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
}

export async function POST(req) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get: (name) => req.cookies.get(name)?.value,
        set: () => {},
        remove: () => {},
      },
    }
  );

  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and OTP are required." },
        { status: 400 }
      );
    }

    await sendOtpToEmail(email, otp);

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Upsert OTP (insert or update)
    const { error } = await supabase
      .from("Otp")
      .upsert([
        {
          email,
          otp,
          expiresAt: expiresAt.toISOString(),
          createdAt: new Date().toISOString(),
        },
      ])
      .eq("email", email); // Ensure email match for update

    if (error) {
      console.error("Supabase error storing OTP:", error);
      return NextResponse.json({ error: "Failed to store OTP." }, { status: 500 });
    }

    return NextResponse.json(
      { message: "OTP sent and stored successfully!" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending OTP:", error);
    return NextResponse.json({ error: "Failed to send OTP." }, { status: 500 });
  }
}
