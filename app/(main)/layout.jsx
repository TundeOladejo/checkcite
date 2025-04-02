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
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// import dynamic from 'next/dynamic';
import { db } from "@/lib/firebase";
import { query, collection, where, getDocs } from "firebase/firestore";

// const TourManager = dynamic(
//   () => import('@/components/TourManager'),
//   {
//     ssr: false,
//     loading: () => null
//   }
// );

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
    label: "DVI",
    icon: <CustomIcons name="facilityIcon" />,
    href: "/dvi",
    id: "",
  },
  {
    label: "Locations",
    icon: <CustomIcons name="locationIcon" />,
    href: "/locations",
    id: "tour1-step5",
  },
  {
    label: "Categories",
    icon: <CustomIcons name="locationIcon" />,
    href: "/categories",
    id: "",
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
  // const [tourManager, setTourManager] = useState(null);

useEffect(() => {
  const fetchOrganizationData = async () => {
    const storedUserRole = localStorage.getItem("userRole");
    const storedUserEmail = localStorage.getItem("userEmail");
    const userData = JSON.parse(localStorage.getItem("userData"));
    const organizationId = userData?.organizationId;

    // const startTour = () => {
    //   if (tourManager) {
    //     tourManager.startTour();
    //   }
    // };

    if (storedUserEmail) setUserEmail(storedUserEmail);
    if (storedUserRole) setUserRole(storedUserRole);

    // Only continue if the role requires it
    if (["admin", "supervisor", "inspector"].includes(storedUserRole) && organizationId) {
      try {
        // Query organizations where organizationId field matches
        const q = query(
          collection(db, "organizations"),
          where("organizationId", "==", organizationId)
        );
        const querySnapshot = await getDocs(q);

        let hasDviAccess = false;
        querySnapshot.forEach((doc) => {
          hasDviAccess = doc.data()?.hasDvi || false;
        });

        // Save to localStorage
        localStorage.setItem("hasDviAccess", JSON.stringify(hasDviAccess));

        // Filter nav links
        const filteredLinks = navLinks.filter((link) => {
          if (link.label === "DVI") {
            return hasDviAccess && ["admin", "supervisor", "inspector"].includes(storedUserRole);
          }
          if (storedUserRole === "super-admin") return link.label === "Dashboard" || link.label === "Organizations";
          if (storedUserRole === "admin") return link.label !== "Organizations";
          if (storedUserRole === "handler") return link.label === "Issues";
          if (storedUserRole === "supervisor") return !["Organizations", "Locations", "Facilities", "Categories"].includes(link.label);
          if (storedUserRole === "inspector") return ["Inspections", "Issues"].includes(link.label);
          return false;
        });

        setFilteredNavLinks(filteredLinks);
      } catch (error) {
        console.error("Error fetching organization data:", error);
      }
    }
  };

  fetchOrganizationData();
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

  // const startTour = () => {
  //   if (userRole === "admin") {
  //     startNextStep("firsttour");
  //   }
  //   if (userRole === "supervisor") {
  //     startNextStep("supervisor");
  //   }
  //   if (userRole === "inspector") {
  //     startNextStep("inspector");
  //   }
  // };

  // useNotification(userEmail);
  if (!filteredNavLinks.length) return null;

  const shouldHideHeaderAndSidebar =
    pathname.startsWith("/inspections/start-inspection") ||
    pathname.startsWith("/inspections/create-inspection");

  return (
    <div className="grid w-full h-svh md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] overflow-hidden">
      {/* <TourManager
        userRole={userRole}
        ref={(ref) => setTourManager(ref)}
      /> */}
      {/* Sidebar */}
      <div className={`hidden border-r bg-white md:block ${
          shouldHideHeaderAndSidebar ? "hidden" : "border-r bg-white sm:block "
        }`}>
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
              <div className="flex flex-col justify-between h-full py-4">
                <div className="grid gap-2">
                  {filteredNavLinks.map((item, index) => (
                    <Link
                      id={item.id}
                      key={index}
                      href={item.href}
                      className={`${
                        pathname.startsWith(item.href)
                          ? "text-[#D22779] bg-[#FCF2F7] rounded-lg font-bold border border-[#D22779]"
                          : "hover:bg-slate-100 hover:rounded"
                      } py-3 px-6 flex items-center gap-4 capitalize font-normal transition-all hoverable-link text-[#4E5D6C]`}
                    >
                      {item.icon}
                      <span className="text-[#333333]">{item.label}</span>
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
                          // onClick={startTour}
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
        <div className={`shrink-0 ${
            shouldHideHeaderAndSidebar ? "hidden md:block" : ""
          }`}>
          <MainHeader data={filteredNavLinks} />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto">
          <main className="container mx-auto flex-grow">
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
