import { IoIosCreate } from "react-icons/io";
import { IoPersonAdd } from "react-icons/io5";
import { TbReportAnalytics } from "react-icons/tb";

const services = [
  {
    icon: <IoIosCreate className="h-12 w-12" />,
    title: "Create inspections",
    description:
      "Initiate a new inspection for any facility in just a few clicks. Customisable checklists make the setup fast and efficient.",
  },
  {
    icon: <IoPersonAdd className="h-12 w-12" />,
    title: "Assign users",
    description:
      "Nominate inspectors to carry out tasks. You can track assignments and monitor progress every step of the way.",
  },
  {
    icon: <TbReportAnalytics className="h-12 w-12" />,
    title: "Get reports",
    description:
      "Once the inspection is completed, receive detailed reports with performance scores, issue tracking, and actionable insights.",
  },
];

const OurServices = () => {
  return (
    <section className="container bg-white px-4 md:px-8 py-4">
      <div className="mx-auto max-w-5xl px-6 md:px-8 py-8 md:py-16 bg-[#D22779] rounded-[64px]">
        <div className="mx-auto grid grid-cols-1 gap-x-8 gap-y-8 md:gap-y-16 md:mx-0 md:max-w-none md:grid-cols-3">
          {services.map((service, index) => (
            <article
              key={index}
              className={`${
                index > 0
                  ? "border-t md:border-t-0 pt-8 md:pt-0 md:border-l border-[#DE6AA2]"
                  : ""
              } ${
                index === services.length - 1
                  ? "border-t md:border-t-0 md:border-l border-[#DE6AA2]"
                  : ""
              } flex w-full text-white max-w-md flex-col items-start justify-between px-6`}
            >
              <div className="relative flex items-center gap-x-4 text-white">
                {service.icon}
              </div>
              <div className="group relative">
                <h3 className="mt-5 text-lg/6 font-semibold">
                  <span className="absolute inset-0" />
                  {service.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm/6 text-[#F2F2F2]">
                  {service.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurServices;
