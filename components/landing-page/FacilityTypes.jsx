"use client";
import { useState } from "react";
import Image from "next/image";
import { IoDocumentText } from "react-icons/io5";

const FacilityTypes = () => {
  const [elements, setElements] = useState([
    {
      id: 1,
      imgSrc: "/branchType.png",
      type: "Branches",
      description:
        "Ipsa officia rerum vel beatae aperiam illo. Omnis quas qui. Corporis adipisci eveniet eos debitis dolores natus explicabo.",
    },
    {
      id: 2,
      imgSrc: "/chargeType.png",
      type: "Charging Stations",
      description:
        "Ipsa officia rerum vel beatae aperiam illo. Omnis quas qui. Corporis adipisci eveniet eos debitis dolores natus explicabo.",
    },
    {
      id: 3,
      imgSrc: "/chargeType.png",
      type: "Swap Stations",
      description:
        "Ipsa officia rerum vel beatae aperiam illo. Omnis quas qui. Corporis adipisci eveniet eos debitis dolores natus explicabo.",
    },
    {
      id: 4,
      imgSrc: "/chargeType.png",
      type: "CafeOne",
      description:
        "Ipsa officia rerum vel beatae aperiam illo. Omnis quas qui. Corporis adipisci eveniet eos debitis dolores natus explicabo.",
    },
  ]);

  const [isContentChanging, setIsContentChanging] = useState(false);

  const handleClick = (clickedElement) => {
    const index = elements.indexOf(clickedElement);
    const newOrder = [...elements.slice(index), ...elements.slice(0, index)];
    setElements(newOrder);

    setIsContentChanging(true);

    setTimeout(() => {
      setIsContentChanging(false); // Reset the content change flag after the delay
    }, 700);
  };

  return (
    <section className="container w-full mx-auto py-24 px-2 md:px-8 bg-[#333333]">
      <p className="mx-auto mt-2 pb-8 w-full text-balance text-center text-4xl font-semibold tracking-tight text-white sm:text-5xl max-w-lg">
        Built to support a range of facility types
      </p>
      <div className="flex flex-col w-full md:flex-row gap-4 items-center md:items-stretch justify-center mt-10">
        {elements.map((element, idx) => (
          <div
            key={idx}
            className={`flex p-6 rounded-[24px] cursor-pointer transition-all duration-700 transform ${
              idx === 0 ? "w-80 scale-100" : "w-80 md:w-24 hover:scale-105"
            } ${
              idx === 0
                ? `${isContentChanging ? "opacity-0" : "opacity-100"}`
                : "opacity-80 translate-y-0 hover:scale-105 hover:opacity-100"
            } bg-[#4E4E4E]`}
            onClick={() => handleClick(element)}
          >
            {idx === 0 ? (
              <div
                className={`text-white transition-transform duration-700 ease-out transform ${
                  isContentChanging ? "opacity-0" : "opacity-100"
                }`}
              >
                <Image
                  src={element.imgSrc}
                  width={320}
                  height={200}
                  alt="illustration"
                  className="mb-4"
                />
                <p className="text-xl font-bold py-4">{element.type}</p>
                <p>{element.description}</p>
              </div>
            ) : (
              <div className="flex flex-col justify-between items-center text-white text-xl font-bold w-full transition-all duration-500 ease-in-out transform translate-x-0">
                <p>{`0${element.id}`}</p>
                <p className="md:writing-vertical-lr">{element.type}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default FacilityTypes;
