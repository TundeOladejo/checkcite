import React, { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BsFillPhoneFill } from "react-icons/bs";
import { FaBell } from "react-icons/fa";
import { VscBellDot, VscBell } from "react-icons/vsc";
import { BiSolidNotification } from "react-icons/bi";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { createClient } from "@/lib/supabase/client";

const NotificationPage = () => {
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState([]);
  const supabase = createClient();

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
      const orgId = await fetchOrganizationId();

      const { data: inspections, error: inspectionsError } = await supabase
        .from("Inspection")
        .select("*")
        .eq("organizationId", orgId);

      const { data: issues, error: issuesError } = await supabase
        .from("Issue")
        .select("*")
        .eq("organizationId", orgId);

      if (inspectionsError || issuesError) {
        console.error("Error fetching data:", inspectionsError || issuesError);
        return;
      }

      const inspectionNotifications = (inspections || [])
        .filter((i) => i.assignee?.name === email)
        .map((i) => ({ ...i, type: "inspections", read: i.read || false }));

      const issuesNotifications = (issues || [])
        .filter((i) => i.assignee === email)
        .map((i) => ({ ...i, type: "issues", read: i.read || false }));

      const all = [...inspectionNotifications, ...issuesNotifications];
      setNotifications(all);
      setUnreadNotifications(all.filter((n) => !n.read));
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [userEmail]);

  const markAllAsRead = async () => {
    const unread = unreadNotifications;

    const updates = unread.map(async (n) => {
      return supabase.from(n.type).update({ read: true }).eq("id", n.id);
    });

    await Promise.all(updates);
    setUnreadNotifications([]);
  };

  const filterNotifications = (type) => {
    if (type === "all") return notifications;
    if (type === "unread") return unreadNotifications;
    return notifications.filter((n) => n.type === type);
  };

  const tabItems = [
    { title: "all", count: notifications.length },
    { title: "unread", count: unreadNotifications.length },
    {
      title: "inspections",
      count: notifications.filter((n) => n.type === "inspections").length,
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
          {unreadNotifications.length > 0 ? (
            <VscBellDot
              size={24}
              className="text-white md:text-[#D22779]"
            />
          ) : (
            <VscBell size={24} className="text-white md:text-[#D22779]" />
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
                            <span className="font-bold">
                              {notification.serialNumber}
                            </span>
                          </p>
                          {/* Optionally format created_at if it's ISO */}
                          <p>
                            <span>
                              {/* formatTimeDifference(notification.created_at) */}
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
