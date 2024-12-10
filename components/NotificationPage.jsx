import React, { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/firebase";
import { doc, getDocs, collection, updateDoc } from "firebase/firestore";
import { formatTimeDifference } from "@/utils/formatTime";
import { BsFillPhoneFill } from "react-icons/bs";

const NotificationPage = () => {
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState([]);

  // Fetch notifications from inspections and issues collections
  const fetchNotifications = async () => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");

    if (!email) {
      console.error("User email not found in localStorage.");
      return;
    }

    setUserRole(role);
    setUserEmail(email);

    try {
      // Fetch inspections
      const inspectionsRef = collection(db, "inspections");
      const inspectionsSnapshot = await getDocs(inspectionsRef);
      let inspectionNotifications = inspectionsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        type: "inspection",
        read: doc.data().read || false,
      }));

      // Fetch issues
      const issuesRef = collection(db, "issues");
      const issuesSnapshot = await getDocs(issuesRef);
      let issuesNotifications = issuesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        type: "issues",
        read: doc.data().read || false,
      }));

      inspectionNotifications = inspectionNotifications.filter(
        (notification) => notification.assignee.name === email
      );

      issuesNotifications = issuesNotifications.filter(
        (notification) => notification.assignee === email
      );

      // Combine both notifications
      let allNotifications = [...inspectionNotifications, ...issuesNotifications];
      console.log("allNotifications", allNotifications)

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
  }, [userEmail]);

  const markAllAsRead = async () => {
    const unreadIds = unreadNotifications.map((notification) => notification.id);

    const promises = unreadIds.map(async (id) => {
      const collectionName = notifications.find((n) => n.id === id)?.type;
      const notificationRef = doc(db, collectionName, id);
      await updateDoc(notificationRef, { read: true });
    });

    await Promise.all(promises);
    setUnreadNotifications([]);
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
    {
      title: "issues",
      count: notifications.filter((n) => n.type === "issues").length,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="flex ml-auto h-8 w-8 border-none bg-transparent rounded-none p-1 shadow-none relative"
          aria-label="Toggle notifications"
        >
          <Bell className="h-5 w-5 bg-none text-white md:text-black" />
          {unreadNotifications.length > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 bg-slate-100 md:bg-red-500 rounded-full" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-full max-h-96 overflow-y-auto">
        <div>
          <Tabs defaultValue={tabItems[0].title} className="w-full pt-4">
            <div className="flex px-4 justify-between items-center pb-2">
              <p className="text-lg font-semibold">Notifications</p>
              <span
                onClick={markAllAsRead}
                className="text-[#D22779] no-underline cursor-pointer"
              >
                Mark all as read
              </span>
            </div>
            <TabsList className="grid w-full grid-cols-4 gap-4 border-b px-4">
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
                    >
                      <div className="flex gap-4 items-center">
                        <div className="bg-[#FCF2F7] w-10 h-10 rounded-full flex justify-center items-center">
                          <span className="text-[#D22779]">
                            <BsFillPhoneFill />
                          </span>
                        </div>
                        <div className="flex flex-col font-normal">
                          <p>
                            You have a new task:{" "}
                            <span className="font-bold">{notification.id}</span>
                          </p>
                          <p>
                            <span>
                              {/* {formatTimeDifference(
                                notification.createdAt.seconds
                              )} */}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filterNotifications(item.title).length === 0 && (
                    <p className="text-center text-gray-500">
                      No notifications
                    </p>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationPage;
