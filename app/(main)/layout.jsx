"use client";

import Link from "next/link";
import Image from "next/image";
import { LuClipboardCheck } from "react-icons/lu";
import { HiOutlinePresentationChartBar } from "react-icons/hi2";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import { RiInformation2Fill } from "react-icons/ri";
import { PiMapPinArea } from "react-icons/pi";
import { SlPeople } from "react-icons/sl";

import MainHeader from "@/components/MainHeader";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
// import { useNotification } from "../../lib/useNotification";

const navLinks = [
  {
    label: "Dashboard",
    icon: <HiOutlinePresentationChartBar className="h-6 w-6" />,
    href: "/dashboard",
  },
  {
    label: "Inspections",
    icon: <LuClipboardCheck className="h-6 w-6" />,
    href: "/inspections",
  },
  {
    label: "Facilities",
    icon: <HiOutlineOfficeBuilding className="h-6 w-6" />,
    href: "/facilities",
  },
  {
    label: "Locations",
    icon: <PiMapPinArea className="h-6 w-6" />,
    href: "/locations",
  },
  {
    label: "Issues",
    icon: <RiInformation2Fill className="h-6 w-6" />,
    href: "/issues",
  },
  {
    label: "Users",
    icon: <SlPeople className="h-6 w-6" />,
    href: "/users",
  },
];

export default function Layout({ params, children }) {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // State to manage filtered nav links
  const [filteredNavLinks, setFilteredNavLinks] = useState(navLinks);

  useEffect(() => {
    // Fetch userRole from localStorage
    const storedUserRole = localStorage.getItem("userRole");
    const storedUserEmail = localStorage.getItem("userEmail");

    if (storedUserEmail) {
      setUserEmail(storedUserEmail);
    }

    if (storedUserRole) {
      setUserRole(storedUserRole);
      updateNavLinks(storedUserRole); // Update nav links based on user role
    }
  }, []);

  // Function to filter nav links based on user role
  const updateNavLinks = (userRole) => {
    const filteredLinks = navLinks.filter((link) => {
      // Display all links for Admins
      if (userRole === "admin") {
        return true; // Include all links
      }

      // Only show "Issues" for Vendors
      if (userRole === "handler") {
        return link.label === "Issues";
      }

      // Only Admins should see "Facilities" and "Locations"
      if (
        (link.label === "Facilities" || link.label === "Locations") &&
        userRole !== "admin"
      ) {
        return false;
      }

      // Hide "Users" and "Dashboard" for Inspectors
      if (
        (link.label === "Users" || link.label === "Dashboard") &&
        userRole === "inspector"
      ) {
        return false;
      }

      return true; // Default: show the link
    });

    setFilteredNavLinks(filteredLinks); // Update state with filtered links
  };

  useEffect(() => {
    updateNavLinks(userRole);
  }, [userRole]);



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

  // useNotification(userEmail);

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-white md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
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
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              <p className="p-6 font-semibold text-[#AAB1B8]">Main Menu</p>
              <div className="grid gap-4">
                {filteredNavLinks.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    className={`${
                      pathname.startsWith(item.href)
                        ? "text-[#D22779] bg-[#FCF2F7] rounded-lg font-bold border border-[#D22779]"
                        : "hover:bg-slate-100 hover:rounded"
                    } py-4 px-6 flex items-center gap-4 capitalize font-normal transition-all`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <MainHeader data={filteredNavLinks} />
        <main className="container mx-auto h-[calc(100vh-60px)]">
          <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 overflow-auto h-5/6 md:h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
