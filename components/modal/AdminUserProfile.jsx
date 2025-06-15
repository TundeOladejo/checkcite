import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FaRegUser } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";
import { Label } from "@/components/ui/label";

// Function to generate a random hex color
const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

// Function to calculate luminance and determine contrasting text color
const getTextColorBasedOnBg = (bgColor) => {
  const r = parseInt(bgColor.slice(1, 3), 16);
  const g = parseInt(bgColor.slice(3, 5), 16);
  const b = parseInt(bgColor.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? 'black' : 'white';
};

const AdminUserProfile = () => {
  // State to hold the user data with default values
  const [userData, setUserData] = useState({
    email: "",
    role: "",
    facilities: [],
  });
  const [userName, setUserName] = useState("");

  const [avatarBgColor, setAvatarBgColor] = useState("#ccc"); // Default avatar background color
  const [avatarTextColor, setAvatarTextColor] = useState("black"); // Default avatar text color

  // Use useEffect to fetch user data from localStorage on component mount
  useEffect(() => {
    const storedUserData = JSON.parse(localStorage.getItem("userData"))
    if (storedUserData) {
      const parsedData = storedUserData;
      setUserData({
        ...parsedData,
        facilities: Array.isArray(parsedData.facilities) ? parsedData.facilities : [],
      });
      setUserName(parsedData?.email?.split("@")[0]);

      // Generate random background color and determine contrasting text color
      const randomColor = getRandomColor();
      setAvatarBgColor(randomColor);
      setAvatarTextColor(getTextColorBasedOnBg(randomColor));
    }
  }, []);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="justify-start">
          <span className="flex items-center">
            <FaRegUser className="mr-2 h-4 w-4" />
            <span>Edit Profile</span>
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[430px] rounded-none p-0">
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white w-full max-w-lg mx-auto shadow-lg">
            {/* Header with Background Color */}
            <div className="relative bg-[#D22779] h-32 flex justify-center">
              {/* Close Button */}
              <DialogClose asChild>
                <button
                  className="absolute top-4 right-4 text-white text-xl"
                  aria-label="Close"
                >
                  <IoClose />
                </button>
              </DialogClose>

              {/* Avatar Overlapping with Random Background and Contrasting Text */}
              <div
                className="absolute -bottom-12 w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold"
                style={{ backgroundColor: avatarBgColor, color: avatarTextColor }}
              >
                {userData.email.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Profile Information */}
            <div className="mt-12 text-center p-4">
              <h2 className="text-2xl font-bold">{userName}</h2>
              <p className="text-gray-600 capitalize">{userData.role}</p>
            </div>

            <div className="flex flex-col mt-4 p-4 gap-4">
              <div>
                <Label htmlFor="email" className="text-[#4E5D6C]">Email address</Label>
                <p>{userData.email}</p>
              </div>
              <div>
                <Label htmlFor="role" className="text-[#4E5D6C]">Role</Label>
                <p className="capitalize">{userData.role}</p>
              </div>
              <div>
                <Label htmlFor="facility" className="text-[#4E5D6C]">Facility</Label>
                <p>
                  {userData.facilities.length > 0
                    ? userData.facilities.map(fac => fac.name).join(", ")
                    : "No facilities assigned"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminUserProfile;
