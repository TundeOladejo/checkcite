import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const Page = () => {
  return (
    <div className="h-screen p-6 mx-auto flex flex-col gap-4">
      <div className="container mx-auto flex gap-12 items-center justify-between md:justify-start">
        <Link href="/">
          <Image
            src={"/logo.svg"}
            width={144}
            height={65}
            alt="checkCITE's logo"
          ></Image>
        </Link>
      </div>
      <div className="h-screen flex mx-auto items-center justify-center">
        <div className="w-full max-w-sm">
          <p className="text-4xl font-semibold mb-6">Anonymous Inspection</p>
          <Button
            className="w-full mt-4 bg-[#D22779] flex justify-center items-center"
            size="xl"
            type="submit"
          >
            Proceed
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Page;
