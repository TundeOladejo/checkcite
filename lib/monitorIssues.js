import { db } from "./firebase"; // Ensure this imports the Admin SDK correctly
import { sendEmail } from "@/lib/email";
import {
  collection,
  where,
  query,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore"; // For client SDK

const monitorIssues = async () => {
  try {
    // Fetch all pending issues
    const q = query(collection(db, "issues"), where("status", "==", "pending"));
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
      const questions = flaggedIssues.map((issue) => issue.question);

      if (!escalationData) {
        console.log(
          `Monitor Issues: No matching escalation data for type ${type}.`
        );
        continue;
      }

      for (const flaggedIssue of flaggedIssues) {
        console.log("Monitor Issues: Processing flagged issue.", flaggedIssue);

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

        const escalationIndex = flaggedIssue.escalationIndex || 0;

        // Check if escalationIndex is within bounds
        if (escalationIndex >= matchingEntry.escalations.length) {
          console.log("Monitor Issues: No more escalations left to process.");
          continue;
        }

        const delay =
          Number(matchingEntry.escalations[escalationIndex].delay) *
          24 *
          60 *
          60 *
          1000;
        const sendEmailDate = new Date(dueDate).getTime() + delay;

        console.log(
          `Monitor Issues: Calculated send email date: ${new Date(
            sendEmailDate
          )}.`
        );

        if (new Date().getTime() >= sendEmailDate) {
          const userToNotify = matchingEntry.escalations[escalationIndex]?.user;
          const assignedUser = issueData.assignee;

          if (userToNotify) {
            console.log(
              `Monitor Issues: Sending email to user: ${userToNotify}, escalation index: ${escalationIndex}.`
            );

            // Collect previous users to CC
            const ccUsers = [];
            for (let i = 0; i < escalationIndex; i++) {
              const prevUser = matchingEntry.escalations[i]?.user;
              if (prevUser) {
                ccUsers.push(prevUser);
              }
            }

            // Ensure the assigned user is also notified
            if (assignedUser && assignedUser !== userToNotify) {
              ccUsers.push(assignedUser);
            }

            console.log(`Monitor Issues: CC users: ${ccUsers.join(", ")}`);

            const currentDate = new Date().toISOString().split("T")[0];
            const scheduleDate = new Date(sendEmailDate)
              .toISOString()
              .split("T")[0];
            // Ensure the current date matches the schedule date before sending the email
            if (currentDate === scheduleDate) {
              const htmlContent = `
                <div
                  style="background-color: #FDE8F0; max-width: 600px; margin: 0 auto; font-family: Switzer, sans-serif; color: #231F20; padding-top: 40px">
                  <div style="text-align: center; margin-bottom: 20px;">
                      <img src="${
                        process.env.IMAGE_URL
                      }/checkMail.png" width="70" height="75" alt="checkCITE's logo" style="display: block; margin: 0 auto;">
                  </div>

                  <div style="max-width: 385px; margin: 0 auto; line-height: 1.6; font-size: 21px; padding-top: 20px">
                      <div style="text-align: center; margin-bottom: 30px;">
                          <p style="margin: 0px;">Dear<strong style="color: #231F20; text-decoration: none; text-transform: capitalize">${
                            userToNotify.split("@")[0]
                          }</strong>,</p>
                          <p style="margin: 0px;">This is Escalation 1. Please see below the outstanding issues </p>
                      </div>

                      <div
                          style="background-color: #ffffff; margin-top: 20px; padding: 15px; border-radius: 10px; font-size: 12px; text-align: center;">
                          <img src="${
                            process.env.IMAGE_URL
                          }/task.png" width="70" height="75" alt="task illustration" style="display: block; margin: 0 auto;">
                          <ul>
                            ${questions.map((question, index) => <li key={index}>{question}</li>)}
                          </ul>
                          <hr>
                          <p>Please review and take the necessary steps to resolve it.</p>
                          <p>Thank you for your attention to this escalation.</p>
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
                          <p>You are getting this message because you have signed up on CheckCITE.</p>
                          <p>20 Marina Road | LG 100221 | Lagos State, Nigeria</p>
                      </div>
                  </div>
                </div>
              `;

              // Send the email with CC
              await sendEmail(
                userToNotify,
                `Escalation Notification: Incomplete Task Alert`,
                htmlContent,
                ccUsers
              );

              // Increment escalation index and save to Firestore
              flaggedIssue.escalationIndex = escalationIndex + 1;
              console.log(
                `Monitor Issues: Updated escalation index to ${
                  escalationIndex + 1
                }.`
              );
            } else {
              console.log(
                `Monitor Issues: Current date ${currentDate} does not match schedule date ${scheduleDate}.`
              );
            }
          }
        }
      }

      // Update the flaggedIssues array in Firestore
      await updateDoc(doc(db, "issues", issueDoc.id), { flaggedIssues });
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

export default monitorIssues;
