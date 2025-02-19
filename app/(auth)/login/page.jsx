import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

const page = () => {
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
        <LoginForm loginLink="/home"  forgotPasswordLink="forgot-password" />
      </div>
  );
};

export default page;
