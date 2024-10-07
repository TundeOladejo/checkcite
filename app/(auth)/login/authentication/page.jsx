import Image from "next/image";
import Link from "next/link";
import AuthenticationForm from "@/components/AuthenticationForm";

const page = () => {
  return (
    <div className="h-full p-6 mx-auto flex flex-col justify-center items-center gap-4">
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
      <AuthenticationForm />
    </div>
  );
};

export default page;
