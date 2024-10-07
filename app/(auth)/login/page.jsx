import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

const page = () => {
  return (
    <div className="w-full lg:grid lg:min-h-[600px] lg:grid-cols-2 xl:min-h-[800px]">
      <div className="h-full p-6 mx-auto flex flex-col gap-4">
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
        <LoginForm loginLink="/home" />
      </div>
      <div className="hidden bg-muted lg:block">
        <Image
          src="/placeholder.svg"
          alt="Image"
          width="1920"
          height="1080"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
};

export default page;
