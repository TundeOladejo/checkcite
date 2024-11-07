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

const OurServices = () => {
  return (
    <section className="container bg-white px-2 md:px-8 py-4">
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
              <div className="relative flex items-center gap-x-4">
                <img
                  alt="image"
                  src={service.imageUrl}
                  className="h-10 w-10 rounded-full bg-gray-50"
                />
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
