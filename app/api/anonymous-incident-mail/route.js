import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { reportee, serialNumber, schedule, location, facility, issue } =
      body;

    const mailOptions = {
      from: `"Checkcite" ${process.env.EMAIL_USERNAME}`,
      to: reportee,
      subject: `New Anonymous Inspection Report Available - ${serialNumber}`,
      html: `
            <div
      style="background-color: #FDE8F0; max-width: 600px; margin: 0 auto; font-family: Switzer, sans-serif; color: #231F20; padding-top: 40px"
    >
       <div style="text-align: center; margin-bottom: 20px;">
            <img src="${
              process.env.IMAGE_URL
            }/checkMail.png" width="70" height="75" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
        </div>


      <div
        style="max-width: 385px; margin: 0 auto; line-height: 1.6; font-size: 21px; padding-top: 20px"
      >
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <p style="margin: 0px;">Hi <strong style="color: #231F20; text-decoration: none; text-transform: capitalize">${
            reportee.split("@")[0]
          }</strong>,</p>
        </div>

        <div
          style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 12px;"
        >
          <img src="${
            process.env.IMAGE_URL
          }/task.png" width="70" height="75" alt="task illustration" style="display: block; margin: 0 auto;">
          <p>
            An anonymous inspection <strong>${serialNumber}</strong> has been completed for one of your
            sites. Here are the key details
          </p> <br />
          <p>
            <strong>Date Of Inspection</strong> <span>${schedule}</span>
          </p>
          <p>
            <strong>Location</strong> <span>${location}</span>
          </p>
          <p>
            <strong>Facility/Site</strong> <span>${facility}</span>
          </p>
          <p>
            <strong>Issue</strong> <span>${issue}</span>
          </p> <br />
          <hr /> <br />
          <p>If you have any questions or need support, feel free to reach out to our team.</p>
        </div>

        <div>

        </div>

                    <div
                style="background-color: #ffffff; margin-top: 20px; padding: 1px 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                <p>Coming soon!</p>
                <table style="width: 100%; padding-bottom: 10px; border-spacing: 5px;">
                    <tr>
                        <td style="width: 50%; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 10px; text-align: center;">
                            <img src="${
                              process.env.IMAGE_URL
                            }/appStore.png" width="32" height="29" alt="app store logo" style="display: block; margin: 0 auto;">
                            <p>Download on the <br> <strong>App Store</strong></p>
                        </td>
                        <td style="width: 50%; font-size: 10px; background-color: black; color: white; border-radius: 10px; padding: 10px; text-align: center;">
                            <img src="${
                              process.env.IMAGE_URL
                            }/googlePlay.png" width="32" height="29" alt="google play logo" style="display: block; margin: 0 auto;">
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
      { message: "Emails sent successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending emails:", error.response || error);
    return NextResponse.json(
      { message: "Failed to send emails. Please check the server logs." },
      { status: 500 }
    );
  }
}
