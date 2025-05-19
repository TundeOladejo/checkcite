"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LuMenu } from "react-icons/lu";

const PageHeader = ({ showNav }) => {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 w-full z-50 backdrop-blur-md">
      <div className="container bg-white bg-opacity-60 py-4 px-4 md:px-8 mx-auto flex items-center justify-between">
        <div>
          <Link href="/">
            <Image
              src={"/logo.svg"}
              width={144}
              height={65}
              className="hidden md:grid"
              alt="checkCITE's logo"
            ></Image>
            <Image
              src={"/check.svg"}
              width={60}
              height={60}
              className="md:hidden"
              alt="checkCITE's logo"
            ></Image>
          </Link>
        </div>

        <Link
          href={"/anonymous"}
          className={`${buttonVariants({
            variant: "ghost",
            size: "xl",
          })} text-[#D22779] hidden md:flex`}
        >
          Anonymous Inspection
        </Link>

        <div className="hidden md:flex">
          <Button
            className="bg-[#D22779] flex justify-center items-center"
            size="xl"
            asChild
          >
            <Link href="/login">Login To CheckCITE</Link>
          </Button>
        </div>

        {/* Mobile Menu (Hidden on Desktop) */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <LuMenu size={32} color="#D22779" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-6">
            <div className="pb-4 border-b">
              <Link href="/">
                <Image
                  src={"/logo.svg"}
                  width={144}
                  height={65}
                  className="hidden md:grid"
                  alt="checkCITE's logo"
                ></Image>
                <Image
                  src={"/check.svg"}
                  width={40}
                  height={40}
                  className="md:hidden"
                  alt="checkCITE's logo"
                ></Image>
              </Link>
            </div>

            <div className="flex flex-col justify-between h-5/6">
              <div className="flex flex-col gap-4 mt-6">
                <Link
                  href={"/anonymous"}
                  className={`${buttonVariants({
                    variant: "outline",
                    size: "xl",
                  })} text-[#D22779]`}
                >
                  Anonymous Inspection
                </Link>
                <Button
                  className="bg-[#D22779] flex justify-center items-center"
                  size="xl"
                  asChild
                >
                  <Link href="/login">Login To CheckCITE</Link>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default PageHeader;
