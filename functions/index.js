const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendNewInspectionNotification = functions.firestore
  .document("inspections/{id}")
  .onCreate(async (snapshot, context) => {
    const inspectionData = snapshot.data();
    const { assignee, description, id } = inspectionData;

    const userSnapshot = await admin.firestore().collection("invites")
      .where("email", "==", assignee.name).get();

    if (!userSnapshot.empty) {
      const userData = userSnapshot.docs[0].data();
      const fcmToken = userData.fcmToken;

      if (fcmToken) {
        const message = {
          notification: {
            title: `You have a new task: ${id}`,
            body: "Click to view details",
          },
          token: fcmToken,
          data: {
            description: description,
            inspectionId: id,
          },
        };

        try {
          await admin.messaging().send(message);
          console.log("Notification sent successfully:", message);
        } catch (error) {
          console.error("Error sending notification:", error);
        }
      }
    }
  });
