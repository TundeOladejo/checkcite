// app/api/cron/route.js
import { db } from '@/lib/firebaseAdmin';
import { sendEmail } from '@/lib/email';
import cron from 'node-cron';

const monitorIssues = async () => {
  // Fetch all issues with status "pending"
  const issuesSnapshot = await db.collection('issues').where('status', '==', 'pending').get();

  for (const issueDoc of issuesSnapshot.docs) {
    const issueData = issueDoc.data();
    const { flaggedIssues = [], type } = issueData;

    // Find the matching escalation based on the issueType
    const escalationsSnapshot = await db
      .collection('escalations')
      .where('id', '==', type)
      .get();

    if (escalationsSnapshot.empty) continue;

    const escalationDoc = escalationsSnapshot.docs[0];
    const escalationData = escalationDoc.data();

    for (const flaggedIssue of flaggedIssues) {
      // Match the flagged issue category with the escalation category
      const matchingCategoryData = escalationData.categoryData.find(
        (categoryEntry) => categoryEntry.category === flaggedIssue.category
      );

      if (!matchingCategoryData) continue;

      // Match savedEntries within the categoryData
      const matchingEntry = matchingCategoryData.savedEntries.find(
        (entry) => entry.category === flaggedIssue.category
      );

      if (!matchingEntry) continue;

      // Calculate when to send the email
      const delayInMilliseconds = Number(matchingEntry.escalations[0].delay) * 24 * 60 * 60 * 1000;
      const sendEmailDate = new Date(flaggedIssue.dueDate).getTime() + delayInMilliseconds;

      console.log("sendEmailDate",sendEmailDate)

      if (Date.now() >= sendEmailDate) {
        // Get the escalation level and assigned user
        const escalationIndex = flaggedIssue.escalationIndex || 0;
        const userToNotify = matchingEntry.escalations[escalationIndex]?.user;
        const assignedUser = matchingEntry.user;

        if (userToNotify) {
          // Send email to the current escalation user
          await sendEmail(
            userToNotify,
            `Escalation Notice for Issue: ${issueDoc.id}`,
            `An issue requires your immediate attention:\n\nIssue Details:\n${JSON.stringify(issueData)}`
          );

          // If not the first escalation level, CC the assigned user
          if (escalationIndex > 0) {
            await sendEmail(
              userToNotify,
              `Escalation Notice for Issue: ${issueDoc.id}`,
              `This is a follow-up notification.\nIssue Details:\n${JSON.stringify(issueData)}\n\nCC: ${assignedUser}`
            );
          }

          // Update the escalationIndex for the next iteration
          flaggedIssue.escalationIndex = escalationIndex + 1;
        }
      }
    }

    // Update the flaggedIssues array in Firestore
    await db.collection('issue').doc(issueDoc.id).update({ flaggedIssues });
  }
};

export const GET = async (req) => {
  // Schedule the cron job to run every minute
  cron.schedule('* * * * *', monitorIssues);
  return new Response('Cron job scheduled successfully.', { status: 200 });
};
