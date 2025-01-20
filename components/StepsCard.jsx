import {
  GiCoffeeBeans,
} from "react-icons/gi";
import { PiUsersDuotone } from "react-icons/pi";
import { AiOutlineUsergroupAdd } from "react-icons/ai";
import { RiUserAddLine } from "react-icons/ri";
import { IoLocation } from "react-icons/io5";
import { MdAddLocationAlt } from "react-icons/md";
import { FaBuilding } from "react-icons/fa6";
import { BsBuildingFillAdd } from "react-icons/bs";
import { BsPatchExclamation } from "react-icons/bs";
import { IoSettingsSharp } from "react-icons/io5";
import { TbPointerCheck } from "react-icons/tb";
import { IoSave } from "react-icons/io5";

const StepsCard = [
  {
    tour: "firsttour",
    steps: [
      {
        icon: <>👋</>,
        title: "Welcome to checkCITE tour!",
        content: (
          <p>
            Click <strong>Next</strong> to proceed through each step of the
            guide, or select <strong>Skip Tour</strong> to head directly to your
            dashboard.
          </p>
        ),
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <PiUsersDuotone />,
        title: "Users",
        content: (
          <p>
            Here, you can add all your users, including administrators and
            handlers.
          </p>
        ),
        selector: "#tour1-step2",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <AiOutlineUsergroupAdd />,
        title: "Add a new user",
        content: <p>Click on the button to add a new user</p>,
        selector: "#tour1-step3",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <RiUserAddLine />,
        title: "Add your first user",
        content: (
          <p>
            To add a user, simply enter their email address, select their role,
            and assign them to the relevant facility or facilities.
            <br />
            <br />
            With checkCITE, you can send up to 10 email invitations
            simultaneously!
          </p>
        ),
        selector: "#tour1-step4",
        side: "bottom",
        showControls: true,
        showSkip: true,
        pointerPadding: 220,
        pointerRadius: 10,
      },
      {
        icon: <IoLocation />,
        title: "Location",
        content: (
          <p>
            Click on <strong>Locations</strong> to manage your facility
            locations.
          </p>
        ),
        selector: "#tour1-step5",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
        // nextRoute: '/docs',
      },
      {
        icon: <MdAddLocationAlt />,
        title: "Add a new Location",
        content: (
          <p className="grid gap-2">
            <span>
              Click on <strong>Add Location</strong> button to reveal the pop-up
            </span>
            <span>
              In the pop-up, enter the location&apos;s address and state.
            </span>
            <span>
              Once completed, click <strong>Submit</strong> to add the location
              to your dashboard.
            </span>
          </p>
        ),
        selector: "#tour1-step6",
        side: "left",
        showControls: true,
        showSkip: true,
        clickThroughOverlay: true,
        pointerPadding: 1300, // Set a very high value for pointer padding
        pointerRadius: 10,
      },
      {
        icon: <FaBuilding />,
        title: "Facilities",
        content: (
          <p>
            The next option on the side menu is <strong>Facilities</strong>,
            where you can manage the facilities designated for inspections.
          </p>
        ),
        selector: "#tour1-step7",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <BsBuildingFillAdd />,
        title: "Add a new Facility",
        content: (
          <p className="grid gap-2">
            <span>
              Click on <strong>Add Facility</strong> button to reveal the pop-up
            </span>
            <span>
              In the pop-up, enter the location&apos;s address and state.
            </span>
            <span>
              Once completed, click <strong>Submit</strong> to add the location
              to your dashboard.
            </span>
          </p>
        ),
        selector: "#tour1-step8",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 1400,
        pointerRadius: 10,
      },
      {
        icon: <BsPatchExclamation />,
        title: "Issues",
        content: (
          <>
            Next on the side menu is Issues, where all inspection-related issues
            are logged and tracked
          </>
        ),
        selector: "#tour1-step9",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <IoSettingsSharp />,
        title: "Go to settings",
        content: <>Click this button to manage issues and set escalations.</>,
        selector: "#tour1-step10",
        side: "bottom-right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <TbPointerCheck />,
        title: "Select a facility type",
        content: (
          <p className="grid gap-2">
            <span>
              Welcome to the <strong>Manage Issues</strong> page of checkCITE! To set
              escalations, start by <strong>selecting a facility type</strong>.
            </span>
            <span>
              Then, scroll down to <strong>Issue Resolution Assignment</strong> to assign
              handlers to specific categories and questions.
            </span>
          </p>
        ),
        selector: "#tour1-step11",
        side: "bottom",
        showControls: true,
        showSkip: true,
        pointerPadding: 500,
        pointerRadius: 10,
      },
      {
        icon: <IoSave />,
        title: "Save changes",
        content: <>Make sure to save the work you have done by clicking this button.</>,
        selector: "#tour1-step12",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
        nextRoute: "/issues",
      },
      {
        icon: <>🎉🎉🎉</>,
        title: "Thats it!",
        content: <>You&apos;re all set to start using checkCITE! If you need a refresher, simply click the <strong>Tour Guide</strong> in the <strong>Help</strong> section (the “?” icon).</>,
        side: "top",
        pointerPadding: 10,
        pointerRadius: 10,
        showControls: true,
        showSkip: false,
      },
    ],
  },
  {
    tour: "secondtour",
    steps: [
      {
        icon: <>👋👋</>,
        title: "Second tour, Step 1",
        content: <>Second tour, first step!</>,
        selector: "#nextstep-step1",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
        nextRoute: "/foo",
        prevRoute: "/bar",
      },
    ],
  },
];

export default StepsCard;
