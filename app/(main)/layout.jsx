"use client";

import Link from "next/link";
import Image from "next/image";
import MainHeader from "@/components/MainHeader";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CustomIcons from "@/components/CustomIcons";
import { Button } from "@/components/ui/button";
import { CircleHelp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNextStep } from 'nextstepjs';

const navLinks = [
  {
    label: "Dashboard",
    icon: <CustomIcons name="dashboard" />,
    href: "/dashboard",
    id: "",
  },
  {
    label: "Inspections",
    icon: <CustomIcons name="inspections" />,
    href: "/inspections",
    id: "tour2-step2",
  },
  {
    label: "Facilities",
    icon: <CustomIcons name="facilityIcon" />,
    href: "/facilities",
    id: "tour1-step7",
  },
  {
    label: "Locations",
    icon: <CustomIcons name="locationIcon" />,
    href: "/locations",
    id: "tour1-step5",
  },
  {
    label: "Issues",
    icon: <CustomIcons name="issues" />,
    href: "/issues",
    id: "tour1-step9",
  },
  {
    label: "Incidents",
    icon: <CustomIcons name="issues" />,
    href: "/incidents",
    id: "tour3-step7",
  },
  {
    label: "Users",
    icon: <CustomIcons name="usersIcon" />,
    href: "/users",
    id: "tour1-step2",
  },
  {
    label: "Organizations",
    icon: <CustomIcons name="usersIcon" />,
    href: "/organizations",
    id: "",
  },
];

export default function Layout({ params, children }) {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [filteredNavLinks, setFilteredNavLinks] = useState(navLinks);
  const { startNextStep, closeNextStep, currentTour, currentStep, setCurrentStep, isNextStepVisible } = useNextStep();

  useEffect(() => {
    const storedUserRole = localStorage.getItem("userRole");
    const storedUserEmail = localStorage.getItem("userEmail");

    if (storedUserEmail) {
      setUserEmail(storedUserEmail);
    }

    if (storedUserRole) {
      setUserRole(storedUserRole);

      const filteredLinks = navLinks.filter((link) => {
        if (storedUserRole === "super-admin") {
          // Super admin can only view Dashboard and Organizations
          return link.label === "Dashboard" || link.label === "Organizations";
        }
        if (storedUserRole === "admin") {
          // Admin has access to all except Organizations
          return link.label !== "Organizations";
        }
        if (storedUserRole === "handler") {
          // Handler only has access to Issues
          return link.label === "Issues";
        }
        if (storedUserRole === "supervisor") {
          // Inspector access restrictions
          return (
            link.label !== "Organizations" &&
            link.label !== "Locations" &&
            link.label !== "Facilities"
          );
        }
        if (storedUserRole === "inspector") {
          // Inspector access restrictions
          return link.label === "Inspections" || link.label === "Issues";
        }
        return false; // Default deny access if role is unrecognized
      });

      setFilteredNavLinks(filteredLinks);
    }
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/firebase-messaging-sw.js")
        .then((registration) => {
          console.log("Service Worker registered:", registration);
        })
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });
    }
  }, []);

  const startTour = () => {
    if(userRole === "admin") {
      startNextStep("firsttour");
    }
    if(userRole === "supervisor") {
      startNextStep("supervisor");
    }
    if(userRole === "inspector") {
      startNextStep("inspector");
    }
  };

  // useNotification(userEmail);
  if (!filteredNavLinks.length) return null;

  return (
    <div className="grid h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-white md:block">
        <div className="flex h-full flex-col gap-2">
          <div className="flex h-14 items-center border-b py-4 px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Image
                src={`/logo.svg`}
                width={144}
                height={65}
                alt="checkCITE's logo"
              />
            </Link>
          </div>
          <div className="flex flex-col h-full">
            <p className="p-6 font-semibold text-[#AAB1B8] text-sm">
              Main Menu
            </p>
            <nav className="px-2 text-sm font-medium lg:px-4 h-full">
              <div className="flex flex-col justify-between h-full py-4">
              <div className="grid gap-4">
                {filteredNavLinks.map((item, index) => (
                  <Link
                    id={item.id}
                    key={index}
                    href={item.href}
                    className={`${
                      pathname.startsWith(item.href)
                        ? "text-[#D22779] bg-[#FCF2F7] rounded-lg font-bold border border-[#D22779]"
                        : "hover:bg-slate-100 hover:rounded"
                    } py-4 px-6 flex items-center gap-4 capitalize font-normal transition-all hoverable-link text-[#4E5D6C]`}
                  >
                    {item.icon}
                    <span className="text-[#333333]">{item.label}</span>
                  </Link>
                ))}
              </div>
              {/* Separate the button from the main nav items */}
              <div className="mt-8 pt-4 border-t px-6">
                {/* <Button variant="ghost" className="w-full">
                  <CircleHelp/> Help
                </Button> */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full">
                      {" "}
                      <CircleHelp /> Help
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <DropdownMenuLabel>
                      <Button
                        variant="ghost"
                        className="w-full"
                        onClick={startTour}
                      >
                        Tour Guide
                      </Button>
                    </DropdownMenuLabel>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <MainHeader data={filteredNavLinks} />
        <main className="container mx-auto h-[calc(100vh-60px)] overflow-auto">
          <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 h-5/6 md:h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
