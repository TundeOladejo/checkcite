import Image from "next/image";
import { BsPatchCheck } from "react-icons/bs";

const qualities = [
  {
    imgSrc: "/inspectionImg.svg",
    title: "Conduct thorough inspections for quality control",
    description: `Ensure that every facility adheres to strict operational
    standards with a digital checklist that leaves no evaluation
    detail unchecked. Easily assign inspections to team members
    across locations.`,
    points: [
      "Image and comment attachment for context",
      "Flag and assign issues on-the-go",
      "Report generation"
    ],
  },
  {
    imgSrc: "/issueImg.svg",
    title:
      "Stay ahead of operational challenges with streamlined issue handling",
    description: `Go beyond merely identifying what requires attention in your facilities. Track resolutions, automatically initiate actions, and re-assign tasks to ensure that nothing slips through the cracks.`,
    points: [
      "Customisable SLA targets",
      "Issue resolution reminders",
      "Escalation paths"
    ],
  },
  {
    imgSrc: "/userMgtImg.svg",
    title: "Quickly onboard users for enhanced collaboration",
    description: `Add or remove users from specific facilities as your needs evolve. Grant the right access to everyone with roles and permissions settings within the platform. Our intuitive onboarding process also allows for quick integration of members.`,
    points: [
      "Role-based access",
      "Centralised user management",
      "Guest invitations"
    ],
  },
  {
    imgSrc: "/userMgtImg.svg",
    title: "Stay informed and in control— all at a glance",
    description: `Make quick decisions with insights into your operations. The checkCITE dashboard presents information clearly, allowing you to effortlessly monitor your facility's performance and identify areas for improvement.`,
    points: [
      "Visual performance tracking",
      "Inspection overview",
      "Dynamic filters"
    ],
  },
];

const UniqueProcess = () => {
  return (
    <section className="container w-full mx-auto py-24 px-4 md:px-8">
      <div className="mx-auto max-w-2xl lg:max-w-7xl">
        <p className="mx-auto mt-2 w-full text-balance text-center text-4xl font-semibold tracking-tight text-gray-950 sm:text-5xl max-w-lg">
          Explore what makes checkCITE efficient
        </p>

        <div className="mt-16 grid gap-4 grid-cols-1">
          {qualities.map((quality, index) => (
            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-8 py-10"
              key={index}
            >
              {index % 2 === 1 ? (
                <>
                  <div className="flex items-center justify-center">
                    <div className="w-full max-w-xl">
                      <h1 className="text-3xl lg:text-3xl font-bold tracking-tight text-gray-900 leading-snug max-w-sm">
                        {quality.title}
                      </h1>
                      <p className="mt-2 text-base md:text-lg leading-relaxed max-w-xl text-gray-600">
                        {quality.description}
                      </p>
                      <ul role="list" className="mt-8 space-y-2 text-gray-600">
                        {quality.points.map((point, index) => (
                          <li className="flex items-center gap-x-2 text-sm" key={index}>
                            <BsPatchCheck
                              aria-hidden="true"
                              className="h-5 w-5 flex-none text-[#01B348]"
                            />
                            <p>{point}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div>
                    <Image
                      src={quality.imgSrc}
                      width={677}
                      height={486}
                      alt="illustration"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <Image
                      src={quality.imgSrc}
                      width={677}
                      height={486}
                      alt="illustration"
                    />
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="w-full max-w-xl">
                      <h1 className="text-3xl lg:text-3xl font-bold tracking-tight text-gray-900 leading-snug max-w-sm">
                        {quality.title}
                      </h1>
                      <p className="mt-2 text-base md:text-lg leading-relaxed max-w-xl text-gray-600">
                        {quality.description}
                      </p>
                      <ul role="list" className="mt-8 space-y-2 text-gray-600">
                        {quality.points.map((point, index) => (
                          <li className="flex items-center gap-x-2 text-sm" key={index}>
                            <BsPatchCheck
                              aria-hidden="true"
                              className="h-5 w-5 flex-none text-[#01B348]"
                            />
                            <p>{point}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UniqueProcess;
