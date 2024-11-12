import { useEffect } from "react";
// import { messaging, db } from "./firebase";
// import { getToken, onMessage } from "firebase/messaging";
import { doc, setDoc } from "firebase/firestore";

const requestNotificationPermission = async (userEmail) => {
  const permission = await Notification.requestPermission();
  if (permission === "granted") {
    try {
      const fcmToken = await getToken(messaging, { vapidKey: process.env.NEXT_PUBLIC_FIREBASE_PUBLIC_VAPID_KEY });
      if (fcmToken) {
        await setDoc(doc(db, "invites", userEmail), { fcmToken }, { merge: true });
        console.log("FCM token stored for user:", userEmail);
      }
    } catch (error) {
      console.error("Error retrieving FCM token:", error);
    }
  }
};

// export const useNotification = (userEmail) => {
//     useEffect(() => {
//         if (userEmail) requestNotificationPermission(userEmail);

//         // Handle notifications in the foreground
//         onMessage(messaging, (payload) => {
//           console.log("Message received. ", payload);
//           const { title, body } = payload.notification;
//           const { description } = payload.data;

//           if (Notification.permission === "granted") {
//             const notification = new Notification(title, {
//               body: body,
//             });

//             notification.onclick = () => {
//               alert(`Inspection Details: ${description}`);
//             };
//           }
//         });
//       }, [userEmail]);
// };
