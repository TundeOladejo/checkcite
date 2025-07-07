"use client";

import Link from "next/link";
import Image from "next/image";
import MainHeader from "@/components/MainHeader";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CircleHelp } from "lucide-react";
import { HiClipboardCheck } from "react-icons/hi";
import { BsFillGrid1X2Fill, BsExclamationOctagonFill } from "react-icons/bs";
import {
  FaCarOn,
  FaLocationDot,
  FaFileCircleExclamation,
} from "react-icons/fa6";
import { FaWarehouse, FaBuilding } from "react-icons/fa";
import { BiSolidCategoryAlt } from "react-icons/bi";
import { HiUsers } from "react-icons/hi2";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNextStep } from "nextstepjs";
import { createClient } from "@/lib/supabase/client";

const navLinks = [
  {
    label: "Dashboard",
    icon: <BsFillGrid1X2Fill className="size-4 text-[#D22779]" />,
    href: "/dashboard",
    id: "",
  },
  {
    label: "Inspections",
    icon: <HiClipboardCheck className="size-4 text-[#D22779]" />,
    href: "/inspections",
    id: "tour2-step2",
  },
  {
    label: "Facilities",
    icon: <FaWarehouse className="size-4 text-[#D22779]" />,
    href: "/facilities",
    id: "tour1-step7",
  },
  {
    label: "DVI",
    icon: <FaCarOn className="size-4 text-[#D22779]" />,
    href: "/dvi",
    id: "",
  },
  {
    label: "Locations",
    icon: <FaLocationDot className="size-4 text-[#D22779]" />,
    href: "/locations",
    id: "tour1-step5",
  },
  {
    label: "Categories",
    icon: <BiSolidCategoryAlt className="size-4 text-[#D22779]" />,
    href: "/categories",
    id: "",
  },
  {
    label: "Issues",
    icon: <BsExclamationOctagonFill className="size-4 text-[#D22779]" />,
    href: "/issues",
    id: "tour1-step9",
  },
  {
    label: "Incidents",
    icon: <FaFileCircleExclamation className="size-4 text-[#D22779]" />,
    href: "/incidents",
    id: "tour3-step7",
  },
  {
    label: "Users",
    icon: <HiUsers className="size-4 text-[#D22779]" />,
    href: "/users",
    id: "tour1-step2",
  },
  {
    label: "Organizations",
    icon: <FaBuilding className="size-4 text-[#D22779]" />,
    href: "/organizations",
    id: "",
  },
];

export default function Layout({ params, children }) {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [filteredNavLinks, setFilteredNavLinks] = useState(navLinks);
  const {
    startNextStep,
    closeNextStep,
    currentTour,
    currentStep,
    setCurrentStep,
    isNextStepVisible,
  } = useNextStep();
  const supabase = createClient()

  useEffect(() => {
    const fetchAndFilterNavLinks = async () => {
      const storedUserRole = localStorage.getItem("userRole");
      const storedUserEmail = localStorage.getItem("userEmail");
      const userData = JSON.parse(localStorage.getItem("userData"));
      const organizationId = userData?.organizationId;

      if (storedUserEmail) setUserEmail(storedUserEmail);
      if (storedUserRole) setUserRole(storedUserRole);

      let hasDviAccess = false;

      // Check DVI access only for relevant roles
      if (
        ["admin", "supervisor", "inspector"].includes(storedUserRole) &&
        organizationId
      ) {
        try {
          const { data, error } = await supabase
            .from("Organization")
            .select("hasDvi")
            .eq("organizationId", organizationId)
            .single();

          if (error) {
            console.error("Error fetching organization data:", error);
          }

          hasDviAccess = data?.hasDvi || false;
          localStorage.setItem("hasDviAccess", JSON.stringify(hasDviAccess));
        } catch (error) {
          console.error("Unexpected error fetching organization data:", error);
        }
      }

      const filteredLinks = navLinks.filter((link) => {
        if (link.label === "DVI") {
          return (
            hasDviAccess &&
            ["admin", "supervisor", "inspector"].includes(storedUserRole)
          );
        }

        switch (storedUserRole) {
          case "super-admin":
            return ["Dashboard", "Organizations"].includes(link.label);
          case "admin":
            return link.label !== "Organizations";
          case "handler":
            return link.label === "Issues";
          case "supervisor":
            return ![
              "Organizations",
              "Locations",
              "Facilities",
              "Categories",
            ].includes(link.label);
          case "inspector":
            return ["Inspections", "Issues"].includes(link.label);
          default:
            return false;
        }
      });

      setFilteredNavLinks(filteredLinks);
    };

    fetchAndFilterNavLinks();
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
    if (userRole === "admin") {
      startNextStep("firsttour");
    }
    if (userRole === "supervisor") {
      startNextStep("supervisor");
    }
    if (userRole === "inspector") {
      startNextStep("inspector");
    }
  };

  // useNotification(userEmail);
  if (!filteredNavLinks.length) return null;

  const shouldHideHeaderAndSidebar =
    pathname.startsWith("/inspections/start-inspection") ||
    pathname.startsWith("/inspections/create-inspection") ||
    pathname.startsWith("/dvi/start-inspection") ||
    pathname.startsWith("/dvi/create-inspection");

  return (
    <div className="grid w-full h-svh md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] overflow-hidden">
      {/* Sidebar */}
      <div
        className={`hidden border-r bg-white md:block ${
          shouldHideHeaderAndSidebar ? "hidden" : "border-r bg-white sm:block "
        }`}
      >
        <div className="flex flex-col gap-2 h-full">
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
          <div className="flex flex-col flex-1 overflow-auto">
            <p className="p-4 font-semibold text-[#AAB1B8] text-sm">
              Main Menu
            </p>
            <nav className="px-2 text-sm font-medium lg:px-4 flex-1 overflow-auto">
              <div className="flex flex-col justify-between h-full pb-4">
                <div className="grid gap-1">
                  {filteredNavLinks.map((item, index) => (
                    <Link
                      id={item.id}
                      key={index}
                      href={item.href}
                      className={`${
                        pathname.startsWith(item.href)
                          ? "text-white rounded-lg font-bold border bg-[#D22779] border-none"
                          : "hover:bg-slate-100 hover:rounded"
                      } py-2 px-6 flex items-center gap-4 capitalize font-normal transition-all hoverable-link text-[#4E5D6C]`}
                    >
                      <span
                        className={`${
                          pathname.startsWith(item.href)
                            ? " bg-white"
                            : "bg-[#FCF2F7]"
                        } p-2 rounded-xl`}
                      >
                        {item.icon}
                      </span>
                      <span
                        className={`${
                          pathname.startsWith(item.href)
                            ? "text-white font-semibold"
                            : "text-[#333333]"
                        } text-base`}
                      >
                        {item.label}
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t px-6">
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

      {/* Main Content */}
      <div className="flex flex-col h-screen overflow-hidden">
        {/* Fixed Header */}
        <div
          className={`shrink-0 ${
            shouldHideHeaderAndSidebar ? "hidden md:block" : ""
          }`}
        >
          <MainHeader data={filteredNavLinks} />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto bg-[#F8F9FA]">
          <main className="container mx-auto flex-grow pb-[60px] md:pb-0">
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
