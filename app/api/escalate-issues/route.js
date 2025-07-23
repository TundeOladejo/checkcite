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

export async function GET(request) {
  try {
    const now = dayjs();
    let totalEmailsSent = 0;

    // Get pending issues
    const { data: issues, error: issueError } = await supabase
      .from("Issue")
      .select("*")
      .eq("status", "pending");

    if (issueError) throw issueError;

    for (const issue of issues) {
      // ✅ Only escalate if due date was exactly one day ago
      if (!issue.dueDate || !dayjs(issue.dueDate).isSame(now, "day")) continue;

      // Get escalation config for this issue's org
      const { data: escalation, error: escError } = await supabase
        .from("Escalation")
        .select("*")
        .eq("organizationId", issue.organizationId)
        .eq("id", issue.type);

      if (escError || !escalation || escalation.length === 0) continue;

      const escalationData = escalation[0];

      if (escalationData.facility?.value !== issue.type) continue;

      const escalationCategory = escalationData.categoryData;

      // Match by category
      const categoryConfig = escalationCategory.find(
        (c) => c.category === issue.category
      );

      if (!categoryConfig || !categoryConfig.savedEntries.length) continue;

      const escalations = categoryConfig.savedEntries[0].escalations;
      if (!escalations || escalations.length === 0) continue;

      // Determine which escalation level should trigger
      let baseDate = dayjs(issue.dueDate);
      let triggeredLevel = -1;
      const currentLevel = issue.currentEscalationLevel || 0;

      for (let i = currentLevel; i < escalations.length; i++) {
        const delay = parseInt(escalations[i].delay, 10);
        baseDate = baseDate.add(delay, "day");
        const isTriggered = now.isAfter(baseDate);

        if (isTriggered) {
          triggeredLevel = (currentLevel === 0) ? 0 : i;
        } else {
          break; // Stop checking further levels if not triggered
        }
      }

      // Skip if no new escalation level
      if (currentLevel >= escalations.length) continue;

      const usersRaw = escalations[triggeredLevel].user;
      const users = Array.isArray(usersRaw) ? usersRaw : [usersRaw];

      for (const email of users) {
        try {
          // Check if the escalation has valid user data
          const escalationLevel = escalations[triggeredLevel];
          if (!escalationLevel || !escalationLevel.user) {
            console.error(`No users found for escalation level ${triggeredLevel} in issue ${issue.serialNumber}`);
            continue; // Skip this level if no user data
          }

          // Proceed if the user data exists
          const usersRaw = Array.isArray(escalationLevel.user) ? escalationLevel.user : [escalationLevel.user];

          for (const email of usersRaw) {
            try {
              await transporter.sendMail({
                from: process.env.EMAIL_USERNAME,
                to: email,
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
                    <p><strong>Original Due Date:</strong> ${dayjs(
                      issue.dueDate
                    ).format("YYYY-MM-DD")}</p>
                    <p><strong>Current Escalation Level:</strong> ${
                      triggeredLevel + 1
                    }</p>
                    <p><strong>Flagged Issues:</strong></p>
                    <ul>
                      ${
                        Array.isArray(issue.flaggedIssues) && issue.flaggedIssues.length > 0
                          ? issue.flaggedIssues
                              .map((flaggedIssue) => `<li>${flaggedIssue}</li>`)
                              .join("")
                          : "<li>No flagged issues</li>"
                      }
                    </ul>
                    <hr />
                    <p>This issue is overdue and has now triggered escalation level <strong>${
                      triggeredLevel + 1
                    }</strong>. Please take immediate action.</p>
                  </div>
                `,
              });

              totalEmailsSent++; // ✅ Count the email sent
            } catch (emailError) {
              console.error(`Failed to send email to ${email} for issue ${issue.serialNumber}:`, emailError);
              // You can choose to log this email failure to a database or alert system for monitoring
            }
          }
        } catch (err) {
          console.error(`Error while processing escalation for issue ${issue.serialNumber}:`, err);
        }
      }

      // Update escalation level in the Issue table
      const newLevel = currentLevel + 1;
      await supabase
        .from("Issue")
        .update({ currentEscalationLevel: newLevel })
        .eq("id", issue.id);
    }

    return NextResponse.json({ message: "Escalation check complete." });
  } catch (err) {
    console.error("[Escalation Error]", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message },
      { status: 500 }
    );
  }
}
