import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FaRegUser } from "react-icons/fa6";
import { IoClose } from "react-icons/io5"; // Import a close icon

const AdminUserProfile = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost">
          <FaRegUser className="mr-2 h-4 w-4" /> Edit Profile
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

              {/* Avatar Overlapping */}
              <div className="absolute -bottom-12 w-24 h-24 rounded-full bg-gray-200 border-4 overflow-hidden">
                {/* <img
                  src="/path-to-avatar.jpg" // Replace with your avatar image
                  alt="Avatar"
                  className="w-full h-full object-cover"
                /> */}
              </div>
            </div>

            {/* Profile Information */}
            <div className="mt-12 text-center p-4">
              <h2 className="text-2xl font-bold">John Doe</h2>
              <p className="text-gray-600">Inspector</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminUserProfile;
