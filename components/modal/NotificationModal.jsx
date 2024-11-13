import React, { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/firebase";
import { doc, getDocs, collection, updateDoc } from "firebase/firestore";
// import { onMessage, getToken } from "firebase/messaging";
import { formatTimeDifference } from "@/utils/formatTime";
import { BsFillPhoneFill } from "react-icons/bs";
import Link from "next/link";

const NotificationModal = () => {
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState([]);

  // Request permission to receive notifications and get FCM token
  // useEffect(() => {
  //   const requestPermission = async () => {
  //     try {
  //       const token = await getToken(messaging, {
  //         vapidKey: process.env.NEXT_PUBLIC_FIREBASE_PUBLIC_VAPID_KEY,
  //       });
  //       console.log("FCM Token:", token);
  //       // Store the token in the database if needed
  //     } catch (error) {
  //       console.error("Error getting token:", error);
  //     }
  //   };

  //   requestPermission();

  //   // Listen for incoming messages
  //   // onMessage(messaging, (payload) => {
  //   //   const { title, body } = payload.notification;
  //   //   const { type } = payload.data;

  //   //   setNotifications((prev) => [
  //   //     ...prev,
  //   //     { id: payload.messageId, title, description: body, type, read: false },
  //   //   ]);
  //   //   setUnreadNotifications((prev) => [
  //   //     ...prev,
  //   //     { id: payload.messageId, title, description: body, type, read: false },
  //   //   ]);
  //   // });
  // }, []);

  // Fetch notifications from Firestore
  const fetchNotifications = async () => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");
    setUserRole(role);
    setUserEmail(email);

    try {
      const inspectionsRef = collection(db, "inspections");
      const inspectionsSnapshot = await getDocs(inspectionsRef);

      let allNotifications = inspectionsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        type: "inspection",
        read: false,
      }));

      if (role === "inspector") {
        allNotifications = allNotifications.filter(
          (inspection) => inspection.assignee?.name === email
        );
      }

      setNotifications(allNotifications);
      setUnreadNotifications(
        allNotifications.filter((notification) => !notification.read)
      );
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const unreadIds = unreadNotifications.map(
      (notification) => notification.id
    );

    const promises = unreadIds.map(async (id) => {
      const notificationRef = doc(db, "inspections", id);
      await updateDoc(notificationRef, { read: true });
    });

    await Promise.all(promises);
    setUnreadNotifications([]);
  };

  const handleNotificationClick = (notification) => {
    console.log("Notification details:", notification);
    // You can expand this to show more details
  };

  const filterNotifications = (type) => {
    if (type === "all") return notifications;
    if (type === "unread") return unreadNotifications;
    return notifications.filter((notification) => notification.type === type);
  };

  const tabItems = [
    { title: "all", count: notifications.length },
    { title: "unread", count: unreadNotifications.length },
    {
      title: "inspection",
      count: notifications.filter((n) => n.type === "inspection").length,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="hidden md:flex ml-auto h-8 w-8 border-none rounded-none p-1 shadow-none relative"
        >
          <Bell className="h-5 w-5" />
          {unreadNotifications.length > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full" />
          )}
          <span className="sr-only">Toggle notifications</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg p-0">
        <Tabs defaultValue={tabItems[0].title} className="w-full pt-4">
          <div className="flex px-4 justify-between items-center pb-2">
            <p className="text-lg font-semibold">Notifications</p>
            <Button
              variant="link"
              onClick={markAllAsRead}
              className="text-[#D22779] no-underline"
            >
              Mark all as read
            </Button>
          </div>
          <TabsList className="grid w-full grid-cols-3 gap-4 border-b px-4">
            {tabItems.map((item, index) => (
              <TabsTrigger
                value={item.title}
                className="flex gap-2"
                key={index}
              >
                <span className="capitalize">{item.title}</span>
                <Badge className="data-[state=active]:bg-[#F9E5E5] data-[state=active]:text-[#D22779] text-[#333333] bg-[#F2F2F2] hover:text-white">
                  {item.count}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>
          {tabItems.map((item) => (
            <TabsContent value={item.title} key={item.title}>
              <div>
                {filterNotifications(item.title).map((notification) => (
                  <div
                    key={notification.id}
                    className="notification-item p-4 border-b cursor-pointer"
                    onClick={(event) => {
                      event.preventDefault();
                      {
                        notification.type === "issue"
                          ? handleNotificationClick(notification)
                          : null;
                      }
                    }}
                  >
                    <p>
                      <strong>
                        {notification.type === "inspection" ? (
                          <div className="flex gap-4 items-center">
                            <div className="bg-[#FCF2F7] w-10 h-10 rounded-full flex justify-center items-center">
                              <span className="text-[#D22779]">
                                <BsFillPhoneFill />
                              </span>
                            </div>
                            <div className="flex flex-col font-normal">
                              <p>
                                You have a new task:{" "}
                                <span className="font-bold">
                                  {notification.id}
                                </span>
                              </p>
                              <p>
                                <span>
                                  {formatTimeDifference(
                                    notification.createdAt.seconds
                                  )}
                                </span>
                              </p>
                            </div>
                          </div>
                        ) : (
                          "Notification"
                        )}
                      </strong>{" "}
                      {notification.title}
                    </p>
                    <p>{notification.description}</p>
                  </div>
                ))}
                {filterNotifications(item.title).length === 0 && (
                  <p className="text-center text-gray-500">No notifications</p>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationModal;
