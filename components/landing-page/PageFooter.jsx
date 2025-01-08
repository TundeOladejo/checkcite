import Image from "next/image";
import Link from "next/link";
import { FaFacebook, FaLinkedin } from "react-icons/fa";
import { RiInstagramFill } from "react-icons/ri";
import { FaXTwitter } from "react-icons/fa6";

const PageFooter = () => {
  return (
    <footer className="container bg-white bg-opacity-60 py-4 px-4 md:px-8 mx-auto flex items-center justify-between border-t">
      <div>
        <Link href="/">
          <Image
            src={"/logo.svg"}
            width={144}
            height={65}
            alt="checkCITE's logo"
          ></Image>
        </Link>
      </div>

      <div className="flex justify-center md:justify-start gap-4">
        <a
          href="[Link to Facebook]"
          aria-label="Facebook"
          className="text-pink-500"
        >
          <FaFacebook size={24} />
        </a>
        <a
          href="[Link to Instagram]"
          aria-label="Instagram"
          className="text-pink-500"
        >
          <RiInstagramFill size={24} />
        </a>
        <a
          href="[Link to Instagram]"
          aria-label="Instagram"
          className="text-pink-500"
        >
          <FaLinkedin size={24} />
        </a>
        <a
          href="[Link to Twitter]"
          aria-label="Twitter"
          className="text-pink-500"
        >
          <FaXTwitter size={24} />
        </a>
      </div>
    </footer>
  );
};

export default PageFooter;
