import { db } from "@/lib/firebaseAdmin";
import { sendEmail } from "@/lib/email";
import cron from "node-cron";
import { collection, where, query, getDocs } from "firebase/firestore";

const monitorIssues = async () => {
  try {
    // Fetch all pending issues
    const q = query(
      collection(db, "issues"),
      where("status", "==", "pending")
    );
    const issuesSnapshot = await getDocs(q);

    if (issuesSnapshot.empty) {
      console.log("Monitor Issues: No pending issues found.");
      return;
    }

    // Preload all escalations
    const escalationsCollection = collection(db, "escalations");
    const escalationsSnapshot = await getDocs(escalationsCollection);
    const escalations = escalationsSnapshot.docs.reduce((acc, doc) => {
      acc[doc.id] = doc.data();
      return acc;
    }, {});

    console.log("escalations", escalations);

    console.log(
      `Monitor Issues: Loaded ${
        Object.keys(escalations).length
      } escalation records.`
    );

    // Process issues
    for (const issueDoc of issuesSnapshot.docs) {
      const issueData = issueDoc.data();
      console.log(
        `Monitor Issues: Processing issue ID ${issueDoc.id}.`,
        issueData
      );

      const { flaggedIssues = [], type, dueDate } = issueData;
      const escalationData = escalations[type];

      if (!escalationData) {
        console.log(
          `Monitor Issues: No matching escalation data for type ${type}.`
        );
        continue;
      }

      for (const flaggedIssue of flaggedIssues) {
        console.log(
          "Monitor Issues: Processing flagged issue.",
          flaggedIssue
        );

        const matchingCategory = escalationData.categoryData.find(
          (cat) => cat.category === flaggedIssue.category
        );

        if (!matchingCategory) {
          console.log(
            `Monitor Issues: No matching category for flagged issue category ${flaggedIssue.category}.`
          );
          continue;
        }

        const matchingEntry = matchingCategory.savedEntries.find(
          (entry) => entry.category === flaggedIssue.category
        );

        if (!matchingEntry) {
          console.log(
            `Monitor Issues: No matching saved entry for flagged issue category ${flaggedIssue.category}.`
          );
          continue;
        }

        const delay =
          Number(matchingEntry.escalations[0].delay) * 24 * 60 * 60 * 1000;
        const sendEmailDate = new Date(dueDate).getTime() + delay;

        console.log(
          `Monitor Issues: Calculated send email date: ${new Date(
            sendEmailDate
          )}.`
        );

        console.log(
          "Monitor Issues: Ready to send email for flagged issue."
        );

        if (new Date() >= sendEmailDate) {
          const escalationIndex = flaggedIssue.escalationIndex || 0;
          const userToNotify =
            matchingEntry.escalations[escalationIndex]?.user;
          const assignedUser = matchingEntry.user;

          if (userToNotify) {
            console.log(
              `Monitor Issues: Sending email to user: ${userToNotify}, escalation index: ${escalationIndex}.`
            );

            await sendEmail(
              userToNotify,
              `Escalation Notice for Issue: ${issueDoc.id}`,
              `Issue Details:\n${JSON.stringify(issueData)}`
            );

            if (escalationIndex > 0) {
              console.log(
                `Monitor Issues: Sending CC email to assigned user: ${assignedUser}.`
              );

              await sendEmail(
                userToNotify,
                `Follow-up: Issue ${issueDoc.id}`,
                `Details:\n${JSON.stringify(
                  issueData
                )}\n\nCC: ${assignedUser}`
              );
            }

            flaggedIssue.escalationIndex = escalationIndex + 1;
            console.log(
              `Monitor Issues: Updated escalation index to ${
                escalationIndex + 1
              }.`
            );
          }
        }
      }

      // Update the flaggedIssues array in Firestore
      await db
        .collection("issues")
        .doc(issueDoc.id)
        .update({ flaggedIssues });
      console.log(
        `Monitor Issues: Updated Firestore for issue ID ${issueDoc.id}.`
      );
    }

    console.log("Monitor Issues: Completed processing all pending issues.");
  } catch (error) {
    console.error(
      "Monitor Issues: Error occurred while processing issues:",
      error
    );
  }
};

let cronJob;

export const GET = async (req) => {
  if (!cronJob) {
    cronJob = cron.schedule("0 * * * *", monitorIssues, { scheduled: true });
    console.log("Cron job started.");
  }
  return new Response("Cron job is running or scheduled.", { status: 200 });
};
