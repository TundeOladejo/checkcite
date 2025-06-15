import { NextResponse } from 'next/server';
import { sendEmail } from "@/lib/emailHandler";

export async function POST(request) {
  try {
    const { email, organizationName } = await request.json();

    await sendEmail({
      to: email,
      subject: 'DVI Access Revoked',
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
            </div>

            <div
                style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 16px; text-align: center;">
                <p>Your organization <strong>${organizationName}</strong> has had its DVI access revoked.</p>
                <p>You will no longer be able to access DVI features in the system.</p>
                <p>If you believe this is an error, please contact support.</p>
                <p>Thank you,</p>
                <p>The Team</p>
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
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to send revocation notification' },
      { status: 500 }
    );
  }
}