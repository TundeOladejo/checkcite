"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import BreadcrumbComponent from "@/components/BreadcrumbComponent";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import AdminUserProfile from "./modal/AdminUserProfile";
import { usePathname } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { useEffect, useState } from "react";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { app } from "@/lib/firebase";
// import NotificationModal from "./modal/NotificationModal";
import NotificationPage from "./NotificationPage";
import ResetPasswordModal from "./ResetPasswordModal";
import { createClient } from "@/lib/supabase/client";


const MainHeader = ({ data }) => {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [avatarLetter, setAvatarLetter] = useState("");
  const [bgColor, setBgColor] = useState("");
  const [textColor, setTextColor] = useState("");
  const [showOverlay, setShowOverlay] = useState(false);
  const [userRole, setUserRole] = useState("");
  const router = useRouter();
  const supabase = createClient();


  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const handleViewNotifications = (questionId, category) => {
    setSelectedQuestionId(questionId);
    setSelectedCategory(category);
    setShowAssignTaskModal(true);
  };

  const handleMoreClick = () => {
    setShowOverlay(true);
  };

  const handleCloseOverlay = () => {
    setShowOverlay(false);
  };

  useEffect(() => {
    // Fetch email from localStorage
    const storedEmail = localStorage.getItem("userEmail");
    setEmail(storedEmail);

    // Extract first letter of the email
    const firstLetter = storedEmail.charAt(0).toUpperCase();
    setAvatarLetter(firstLetter);

    // Generate a random background color for the avatar
    const colors = ["#D22779", "#FF5722", "#4CAF50", "#2196F3", "#FFEB3B"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    setBgColor(randomColor);

    // Set contrasting text color (black or white) based on background color
    const contrastColor = getContrastYIQ(randomColor);
    setTextColor(contrastColor);

    const fetchUserDetails = async () => {
      try {
        const storedEmail = localStorage.getItem("userEmail"); // or get from session/auth
        if (!storedEmail) {
          console.warn("No email found in localStorage");
          return;
        }

        const { data, error } = await supabase
          .from("Invite")
          .select("*")
          .eq("email", storedEmail)
          .single();

        if (error) {
          console.error("Supabase query error:", error.message);
          return;
        }

        if (data) {
          const { role } = data;

          // Store role and full user data
          setUserRole(role);
          localStorage.setItem("userRole", role);
          localStorage.setItem("userData", JSON.stringify(data));
        } else {
          console.warn("No matching user found in Supabase Invite table.");
        }
      } catch (error) {
        console.error("Unexpected error fetching user details:", error);
      }
    };

    fetchUserDetails();
  }, []);

  // Function to determine contrasting color (black or white)
  function getContrastYIQ(hexColor) {
    hexColor = hexColor.replace("#", "");
    const r = parseInt(hexColor.substr(0, 2), 16);
    const g = parseInt(hexColor.substr(2, 2), 16);
    const b = parseInt(hexColor.substr(4, 2), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? "black" : "white";
  }

  return (
    <>
      <header className="flex h-14 items-center gap-4 border-b bg-[#D22779] md:bg-white px-4 lg:h-[60px] lg:px-6">
        <Image
          src={`/logo-white.svg`}
          className="md:hidden"
          width={100}
          height={100}
          alt="checkCITE logo"
        />
        <div className="w-full flex-1 flex-row">
          <div className="items-center font-bold hidden md:flex">
            <BreadcrumbComponent />
          </div>
        </div>

        <div className="border-r p-1">
          {/* <NotificationModal /> */}
          <NotificationPage />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex min-w-0 md:gap-x-4 cursor-pointer">
              <div
                className="flex items-center justify-center h-10 w-10 rounded-full"
                style={{ backgroundColor: bgColor, color: textColor }}
              >
                {avatarLetter}
              </div>
              <div className="min-w-0 flex-auto">
                <p className="hidden md:flex text-md font-semibold leading-6 text-gray-900 mb-0">
                  {email.split("@")[0]}
                </p>
                <p className="hidden md:flex truncate text-xs leading-5 text-gray-500">
                  {email}
                </p>
              </div>
              <span className="sr-only">Toggle user menu</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="flex flex-col">
            <AdminUserProfile />
            <DropdownMenuSeparator />
            <ResetPasswordModal />
            <DropdownMenuSeparator />
            <Button
              variant="ghost"
              className="text-[#D22727] text-md justify-start"
              onClick={(e) => {
                e.stopPropagation();
                logout();
              }}
            >
              <span className="flex items-center">
                <LuLogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </span>
            </Button>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Bottom Navigation Bar for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t md:hidden flex justify-between items-center p-2">
        {data.slice(0, 4).map((item, index) => (
          <Link
            key={index}
            href={item.href}
            className={`${pathname.startsWith(item.href)
                ? "text-[#D22779]"
                : "text-gray-500 hover:text-black"
              } flex flex-col items-center justify-center w-full capitalize font-medium transition-all`}
          >
            <div className="flex flex-col items-center">
              {item.icon}
              <span className="text-xs mt-1">{item.label}</span>
            </div>
          </Link>
        ))}
        {data.length > 4 && (
          <button
            onClick={handleMoreClick}
            className="flex flex-col items-center justify-center w-full text-gray-500 hover:text-black transition-all"
          >
            <div>•••</div>
            <span className="text-xs mt-1">More</span>
          </button>
        )}
      </nav>

      {showOverlay && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex flex-col justify-end z-50">
          <div className="bg-white p-4 rounded-t-lg">
            <button
              onClick={handleCloseOverlay}
              className="text-gray-500 hover:text-black transition-all mb-4 justify-end"
            >
              Close ✕
            </button>
            <div className="flex space-y-2">
              {data.slice(4).map((item, index) => (
                <Link
                  key={index}
                  href={item.href}
                  className={`${pathname.startsWith(item.href)
                      ? "text-[#D22779]"
                      : "text-gray-500 hover:text-black"
                    } flex flex-col items-center justify-center w-full capitalize font-medium transition-all`}
                >
                  <div className="flex flex-col items-center">
                    {item.icon}
                    <span className="ml-2">{item.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MainHeader;
