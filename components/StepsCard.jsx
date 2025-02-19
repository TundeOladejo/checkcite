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
import next from "next";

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
        side: "bottom",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <RiUserAddLine />,
        title: "Add your first user",
        content: <p className="grid gap-2">
          <span>
            To add a user, simply enter their email address, select their role,
            and assign them to the relevant facility or facilities.
          </span>
          <span>
            With checkCITE, you can send up to 10 email invitations
            simultaneously!
          </span>
          <span>
            You can click <strong>Next</strong> to skip this process.
          </span>
        </p>,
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
          <p className="grid gap-2">
            <span>Click on <strong>Locations</strong> to manage your facility
              locations.</span>
            <span>
              Then click <strong>Next</strong> to continue.
            </span>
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
        pointerPadding: 10, // Set a very high value for pointer padding
        pointerRadius: 10,
      },
      {
        icon: <FaBuilding />,
        title: "Facilities",
        content: (
          <p className="grid gap-2">
            <span>The next option on the side menu is <strong>Facilities</strong>,
              where you can manage the facilities designated for inspections.</span>

            <span>
              Then click <strong>Next</strong> to continue.
            </span>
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
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <BsPatchExclamation />,
        title: "Issues",
        content: (
          <p className="grid gap-2">
            <span>Next on the side menu is Issues, where all inspection-related issues
              are logged and tracked</span>
            <span>
              Then click <strong>Next</strong> to continue.
            </span>
          </p>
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
        content: <p className="grid gap-2">
          <span>Click this button to manage issues and set escalations.</span>
          <span>
            Then click <strong>Next</strong> to continue.
          </span>
        </p>,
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
              Then click <strong>Next</strong> to continue.
            </span>
          </p>
        ),
        selector: "#tour1-step11",
        side: "bottom",
        showControls: true,
        showSkip: true,
        pointerPadding: 200,
        pointerRadius: 10,
      },
      {
        icon: <TbPointerCheck />,
        title: "Assign handlers",
        content: (
          <p className="grid gap-2">
            <span>Assign handlers to specific categories and questions.</span>
            <span>
              Once you are done, scroll back to the top then click <strong>Next</strong> to continue.
            </span>
          </p>
        ),
        selector: "#tour1-step12",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <IoSave />,
        title: "Save changes",
        content: <p className="grid gap-2">Make sure to save the work you have done by clicking this button.</p>,
        selector: "#tour1-step13",
        side: "bottom",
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
    tour: "inspector",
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
        title: "Inspections",
        content: (
          <p>
            Here, you can view all inspections assigned to you
          </p>
        ),
        selector: "#tour2-step2",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <PiUsersDuotone />,
        title: "Inspection",
        content: (
          <p className="grid gap-2">
            <span>Here, you can view all your inspections. </span>
            <span>A <strong>Start Inspection</strong> button will appear when an inspection is available.</span>
          </p>
        ),
        selector: "#tour2-step3",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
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
    tour: "supervisor",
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
        title: "View Users",
        content: <p> Here, you can view all your inspectors, and
          handlers.</p>,
        selector: "#tour3-step2",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <PiUsersDuotone />,
        title: "Inspections",
        content: (
          <p>
            Here, you can view all inspections. Click on the <strong>Inspections</strong> tab to view all inspections.
          </p>
        ),
        selector: "#tour2-step2",
        side: "top",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <PiUsersDuotone />,
        title: "Inspection",
        content: (
          <p className="grid gap-2">
            <span>Here, you can view all inspections carried out. </span>
          </p>
        ),
        selector: "#tour2-step3",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <BsPatchExclamation />,
        title: "Issues",
        content: (
          <p className="grid gap-2">
            <span>Next on the side menu is Issues, where all inspection-related issues
              are logged and tracked</span>
            <span>
              Click on the <strong>Issues</strong> tab to view issues page.
            </span>
          </p>
        ),
        selector: "#tour1-step9",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <PiUsersDuotone />,
        title: "View Issues",
        content: (
          <p className="grid gap-2">
            <span>Here, you can view all issues assigned to handlers. </span>
          </p>
        ),
        selector: "#tour3-step6",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <BsPatchExclamation />,
        title: "Incidents",
        content: (
          <p className="grid gap-2">
            <span>Next on the side menu is Incidents, where all incident-related issues
              are logged and tracked</span>
            <span>
              Click on the <strong>Incidents</strong> tab to view Incidents page.
            </span>
          </p>
        ),
        selector: "#tour3-step7",
        side: "right",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
      },
      {
        icon: <PiUsersDuotone />,
        title: "View Incidents",
        content: (
          <p className="grid gap-2">
            <span>Here, you can view all incidents assigned to you. </span>
          </p>
        ),
        selector: "#tour3-step8",
        side: "left",
        showControls: true,
        showSkip: true,
        pointerPadding: 10,
        pointerRadius: 10,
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
];

export default StepsCard;
