import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const PageHeader = ({ showNav }) => {
  return (
    <header className="fixed top-0 w-full z-50 backdrop-blur-md">
      <div className="container bg-white bg-opacity-60 py-4 px-2 md:px-8 mx-auto flex items-center justify-between">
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
              width={40}
              height={40}
              className="md:hidden"
              alt="checkCITE's logo"
            ></Image>
          </Link>
        </div>

        <div>
          <Button
            className="bg-[#D22779] flex justify-center items-center"
            size="xl"
            asChild
          >
            <Link href="/login">Login To CheckCITE</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default PageHeader;
