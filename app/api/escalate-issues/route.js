import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import dayjs from "dayjs";

// Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Email transport config
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Helper to generate simple .ics calendar event string
function generateICS(issue, newDueDate) {
  const startDate = dayjs(newDueDate).startOf("day").format("YYYYMMDD");
  const endDate = dayjs(newDueDate)
    .add(1, "day")
    .startOf("day")
    .format("YYYYMMDD");

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//YourOrg//Issue Escalation//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
DTSTAMP:${dayjs().format("YYYYMMDDTHHmmss")}Z
DTSTART;VALUE=DATE:${startDate}
DTEND;VALUE=DATE:${endDate}
SUMMARY:Issue Escalation - ${issue.serialNumber}
DESCRIPTION:Escalation due date for issue ${
    issue.serialNumber
  }.\nPlease take necessary action before this date.
STATUS:CONFIRMED
SEQUENCE:0
UID:${issue.id}@yourdomain.com
END:VEVENT
END:VCALENDAR`;
}

export async function GET(request) {
  try {
    const now = dayjs();
    let totalEmailsSent = 0;

    const { data: issues, error: issueError } = await supabase
      .from("Issue")
      .select("*")
      .eq("status", "pending");

    if (issueError) throw issueError;

    for (const issue of issues || []) {
      if (!issue.dueDate) continue;

      const dueDate = dayjs(issue.dueDate);
      const sendDate = dueDate.add(1, "day");

      if (!now.isSame(sendDate, "day")) continue;

      const { data: escalation, error: escError } = await supabase
        .from("Escalation")
        .select("*")
        .eq("organizationId", issue.organizationId)
        .eq("id", issue.type);

      if (escError || !escalation || escalation.length === 0) continue;

      const escalationData = escalation[0];
      if (escalationData.facility?.value !== issue.type) continue;

      const escalationCategory = escalationData.categoryData;
      const categoryConfig = escalationCategory?.find(
        (c) => c.category === issue.category
      );
      if (!categoryConfig?.savedEntries?.[0]?.escalations?.length) continue;

      const escalations = categoryConfig.savedEntries[0].escalations;

      const currentLevel = issue.currentEscalationLevel || 0;
      const nextEscalation = escalations[currentLevel];
      if (!nextEscalation) continue;

      let recipients = nextEscalation.user || [];

      if (recipients.length === 0) {
        const { data: orgData, error: orgError } = await supabase
          .from("Organization")
          .select("groupEmail")
          .eq("id", issue.organizationId)
          .single();

        if (orgError || !orgData?.groupEmail) {
          recipients = ["checkcitedb@gmail.com.ng"];
        } else {
          recipients = [orgData.groupEmail];
        }
      }

      const isFinalLevel = currentLevel === escalations.length - 1;
      const escalationLevelNumber = currentLevel + 1;

      // Calculate new due date
      let newDueDate;
      if (isFinalLevel) {
        newDueDate = now.add(3, "day").format("YYYY-MM-DD");
      } else {
        const nextDelay = parseInt(
          escalations[currentLevel + 1]?.delay || "0",
          10
        );
        newDueDate = now.add(nextDelay, "day").format("YYYY-MM-DD");
      }

      const actionNote = isFinalLevel
        ? `<p><strong>This is the final escalation level.</strong> Please resolve the issue by <strong>${newDueDate}</strong> or further actions will be taken.</p>`
        : `<p>Please take immediate action. The next escalation will occur if the issue is not resolved by <strong>${newDueDate}</strong>.</p>`;

      // Prepare CC email (person assigned to the issue)
      const ccEmails = [];
      if (issue.inspectionAssignee?.email) {
        ccEmails.push(issue.inspectionAssignee.email);
      }

      const icsContent = generateICS(issue, newDueDate);

      for (const email of recipients) {
        try {
          await transporter.sendMail({
            from: process.env.EMAIL_USERNAME,
            to: email,
            cc: ccEmails.length > 0 ? ccEmails.join(",") : undefined,
            subject: `🚨 Escalation Alert: Issue ${issue.serialNumber}`,
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; background: #f9f9f9; border: 1px solid #ddd;">
                <h2 style="color: #d9534f;">⚠️ Escalation Alert</h2>
                <p><strong>Issue:</strong> ${issue.serialNumber}</p>
                <p><strong>Issue Handler:</strong> ${issue.issueHandler}</p>
                <p><strong>Facility:</strong> ${
                  issue.facility?.name || "Unknown"
                }</p>
                <p><strong>Category:</strong> ${issue.category}</p>
                <p><strong>Assignee:</strong> ${
                  issue.inspectionAssignee?.name || "Unassigned"
                }</p>
                <p><strong>Created:</strong> ${dayjs(issue.createdAt).format(
                  "YYYY-MM-DD HH:mm"
                )}</p>
                <p><strong>Original Due Date:</strong> ${dueDate.format(
                  "YYYY-MM-DD"
                )}</p>
                <p><strong>Escalation Level:</strong> ${escalationLevelNumber}</p>
                <p><strong>New Due Date:</strong> ${newDueDate}</p>
                <p><strong>Flagged Issues:</strong></p>
                <ul>
                  ${
                    Array.isArray(issue.flaggedIssues) &&
                    issue.flaggedIssues.length > 0
                      ? issue.flaggedIssues
                          .map((flag) => `<li>${flag}</li>`)
                          .join("")
                      : "<li>No flagged issues</li>"
                  }
                </ul>
                <hr />
                ${actionNote}
              </div>
            `,
            alternatives: [
              {
                contentType: "text/calendar; charset=UTF-8; method=REQUEST",
                content: icsContent,
              },
            ],
          });

          totalEmailsSent++;

          // Update issue with new escalation level and due date
          await supabase
            .from("Issue")
            .update({
              currentEscalationLevel: escalationLevelNumber,
              dueDate: newDueDate,
            })
            .eq("id", issue.id);

          console.log(
            `Escalation email sent for issue ${issue.serialNumber} to ${email}, updated level to ${escalationLevelNumber} and due date to ${newDueDate}`
          );

          break; // Only send one email per issue per run
        } catch (error) {
          console.error(
            `Failed sending email to ${email} for issue ${issue.serialNumber}:`,
            error
          );
        }
      }
    }

    return NextResponse.json({
      message: "Escalation check complete.",
      totalEmailsSent,
    });
  } catch (err) {
    console.error("[Escalation Error]", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message || String(err) },
      { status: 500 }
    );
  }
}
