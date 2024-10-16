"use client";
import Link from "next/link";
import Image from "next/image";
import { Bell } from "lucide-react";
import BreadcrumbComponent from "@/components/BreadcrumbComponent";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import AdminUserProfile from "./modal/AdminUserProfile";
import { usePathname } from "next/navigation";
import { LuLogOut } from "react-icons/lu";

const MainHeader = ({ data }) => {
  const pathname = usePathname();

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
        <Button
          variant="outline"
          size="icon"
          className="hidden md:flex ml-auto h-8 w-8 border-none rounded-none p-1 shadow-none"
        >
          <Bell className="h-5 w-5" />
          <span className="sr-only">Toggle notifications</span>
        </Button>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex min-w-0 md:gap-x-4 cursor-pointer">
              <svg
                className="h-12 w-12 text-white md:text-gray-300"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                data-slot="icon"
              >
                <path
                  fillRule="evenodd"
                  d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653Zm-12.54-1.285A7.486 7.486 0 0 1 12 15a7.486 7.486 0 0 1 5.855 2.812A8.224 8.224 0 0 1 12 20.25a8.224 8.224 0 0 1-5.855-2.438ZM15.75 9a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="min-w-0 flex-auto">
                <p className="hidden md:flex text-md font-semibold leading-6 text-gray-900">
                  John Doe
                </p>
                <p className="hidden md:flex mt-1 truncate text-xs leading-5 text-gray-500">
                  johndoe@example.com
                </p>
              </div>
              <span className="sr-only">Toggle user menu</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="flex flex-col">
            <AdminUserProfile />
            <Button
              asChild
              variant="ghost"
              className="text-[#D22727] text-md justify-start"
            >
              <Link href="/login">
                <LuLogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </Link>
            </Button>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Bottom Navigation Bar for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t md:hidden flex justify-between items-center p-2">
        {data.map((item, index) => {
          return (
            <Link
              key={index}
              href={item.href}
              className={`${
                pathname.startsWith(item.href)
                  ? "text-[#D22779]"
                  : "text-gray-500 hover:text-black"
              } flex flex-col items-center justify-center w-full capitalize font-medium transition-all`}
            >
              <div className="flex flex-col items-center">
                {item.icon}
                <span className="text-xs mt-1">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default MainHeader;
