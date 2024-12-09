import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

const HeroSection = () => {
  return (
    <div className="container w-full mx-auto mt-24 pt-12 md:mb-10 md:py-24 px-2 md:px-8 md:bg-no-repeat md:bg-right md:bg-[url('/checkHeroBg.svg')]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center md:pb-14">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 leading-snug capitalize max-w-lg">
            Simplify Facility Management with CheckCITE: Smarter Inspections, Seamless Operations, Better Results
          </h1>
          <p className="mt-6 text-lg md:text-xl leading-relaxed max-w-lg text-gray-600">
          From customized inspection checklists to real-time reporting and analytics, CheckCITE provides the tools you need to maintain high standards and make informed decisions.
          </p>
          <div className="mt-4 md:mt-10 flex gap-x-6">
            <Button
              className="bg-[#D22779] flex justify-center items-center"
              size="xl"
              asChild
            >
              <Link href="/login">Start Inspecting Now</Link>
            </Button>
          </div>
        </div>

        <div className="flex max-h-80 md:h-full justify-end md:hidden">
          <Image
            src={"/checkHeroBg.svg"}
            width={504}
            height={520}
            alt="checkCITE's logo"
          ></Image>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
