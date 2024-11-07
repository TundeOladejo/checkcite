import { Button } from "@/components/ui/button";
import Link from "next/link";

const services = [
  {
    title: "Quick reporting",
    description:
      "Capture and submit inspection data instantly to facilitate rapid follow-up and action.",
    imageUrl:
      "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
  },
  {
    title: "Multi-location support",
    description:
      "Track performance and compliance across a variety of facilities from one unified platform.",
    imageUrl:
      "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
  },
  {
    title: "Automated workflow",
    description:
      "Streamline issue tracking and resolution with automated reminders, and escalations to reduce manual work.",
    imageUrl:
      "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
  },
];

const StepsSection = () => {
  return (
    <div className="bg-white px-2 mb:px-8 py-4">
      <div className="mx-auto max-w-5xl lg:px-8 py-8 md:pt-16">
        <p className="mx-auto mt-2 pb-16 w-full text-balance text-center text-4xl font-semibold tracking-tight sm:text-5xl max-w-lg">
          Using checkCITE is as easy as 1-2-3
        </p>
        <div className="mx-auto grid grid-cols-1 gap-x-8 gap-y-8 md:gap-y-16 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {services.map((service, index) => (
            <article
              key={index}
              className={`${
                index > 0
                  ? "border-t md:border-t-0 pt-8 md:pt-0 md:border-l border-[#E4E3E4]"
                  : ""
              } ${
                index === services.length - 1
                  ? "border-t md:border-t-0 md:border-l border-[#E4E3E4]"
                  : ""
              } flex w-full max-w-md flex-col items-start justify-between px-6`}
            >
              <div className="relative flex items-center gap-x-4 border py-1 px-3 rounded-lg">
                {`${index + 1}`}
              </div>
              <div className="group relative">
                <h3 className="mt-5 text-lg/6 font-semibold">
                  <span className="absolute inset-0" />
                  {service.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm/6">
                  {service.description}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="py-8 flex justify-center gap-x-6">
          <Button
            className="bg-[#D22779] flex justify-center items-center"
            size="xl"
            asChild
          >
            <Link href="/login">See For Yourself</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StepsSection;
