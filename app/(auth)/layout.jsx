import Image from "next/image";
export default function LibraryLayout({ children }) {
  return (
    <div className="w-full grid lg:grid lg:min-h-screen lg:grid-cols-2">
      <section>{children}</section>
      <div className="hidden bg-muted lg:block lg:p-4">
        <Image
          src="/splashImg.jpg"
          alt="Image"
          width="1920"
          height="1080"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
