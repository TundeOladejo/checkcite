import { db } from '@/lib/firebaseAdmin';
import { sendEmail } from '@/lib/email';
import cron from 'node-cron';

const monitorIssues = async () => {
  try {
    // Fetch all pending issues
    const issuesSnapshot = await db.collection('issues').where('status', '==', 'pending').get();

    if (issuesSnapshot.empty) return;

    // Preload all escalations
    const escalationsSnapshot = await db.collection('escalations').get();
    const escalations = escalationsSnapshot.docs.reduce((acc, doc) => {
      acc[doc.id] = doc.data();
      return acc;
    }, {});

    // Process issues
    for (const issueDoc of issuesSnapshot.docs) {
      const issueData = issueDoc.data();
      const { flaggedIssues = [], type } = issueData;
      const escalationData = escalations[type];

      if (!escalationData) continue;

      for (const flaggedIssue of flaggedIssues) {
        const matchingCategory = escalationData.categoryData.find(
          (cat) => cat.category === flaggedIssue.category
        );

        if (!matchingCategory) continue;

        const matchingEntry = matchingCategory.savedEntries.find(
          (entry) => entry.category === flaggedIssue.category
        );

        if (!matchingEntry) continue;

        const delay = Number(matchingEntry.escalations[0].delay) * 24 * 60 * 60 * 1000;
        const sendEmailDate = new Date(flaggedIssue.dueDate).getTime() + delay;

        if (Date.now() >= sendEmailDate) {
          const escalationIndex = flaggedIssue.escalationIndex || 0;
          const userToNotify = matchingEntry.escalations[escalationIndex]?.user;
          const assignedUser = matchingEntry.user;

          if (userToNotify) {
            await sendEmail(
              userToNotify,
              `Escalation Notice for Issue: ${issueDoc.id}`,
              `Issue Details:\n${JSON.stringify(issueData)}`
            );

            if (escalationIndex > 0) {
              await sendEmail(
                userToNotify,
                `Follow-up: Issue ${issueDoc.id}`,
                `Details:\n${JSON.stringify(issueData)}\n\nCC: ${assignedUser}`
              );
            }

            flaggedIssue.escalationIndex = escalationIndex + 1;
          }
        }
      }

      await db.collection('issues').doc(issueDoc.id).update({ flaggedIssues });
    }
  } catch (error) {
    console.error('Error in monitorIssues:', error);
  }
};

let cronJob;

export const GET = async (req) => {
  if (!cronJob) {
    cronJob = cron.schedule('0 * * * *', monitorIssues, { scheduled: true });
    console.log('Cron job started.');
  }
  return new Response('Cron job is running or scheduled.', { status: 200 });
};
