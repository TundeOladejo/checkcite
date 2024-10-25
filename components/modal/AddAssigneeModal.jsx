import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";

const AddAssigneeModal = ({ open, onClose, users = [] }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [externalEmails, setExternalEmails] = useState([""]);

    const filteredUsers = users.filter((user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleUserSelect = (user) => {
      setSelectedUsers((prevSelected) =>
        prevSelected.includes(user)
          ? prevSelected.filter((u) => u !== user)
          : [...prevSelected, user]
      );
    };

    const handleEmailChange = (index, value) => {
      const newEmails = [...externalEmails];
      newEmails[index] = value;
      setExternalEmails(newEmails);
    };

    const addAnotherEmail = () => {
      setExternalEmails([...externalEmails, ""]);
    };

    const removeEmail = (index) => {
      const newEmails = externalEmails.filter((_, i) => i !== index);
      setExternalEmails(newEmails);
    };

    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="p-6">
          <div className="flex justify-between items-center border-b pb-4">
            <DialogTitle>Select user</DialogTitle>
            <DialogClose asChild>
              <Button variant="outline" onClick={onClose}>
              <X />
              </Button>
            </DialogClose>
          </div>

          <div className="mt-4">
            {/* Search bar */}
            <Input
              placeholder="Search user"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {/* List of users */}
            <div className="mt-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="flex items-center space-x-2 mt-2">
                  <Checkbox
                    checked={selectedUsers.includes(user)}
                    onCheckedChange={() => handleUserSelect(user)}
                  />
                  <span>{user.name}</span>
                </div>
              ))}
            </div>

            {/* Selected users */}
            <div className="mt-6">
              <p className="font-semibold">Selected users</p>
              {selectedUsers.map((user) => (
                <div key={user.id} className="flex items-center space-x-2 mt-2">
                  <Checkbox checked disabled />
                  <span>{user.name}</span>
                </div>
              ))}
            </div>

            {/* External user input */}
            <div className="mt-6">
              <p className="font-semibold">Assign to external user</p>
              {externalEmails.map((email, index) => (
                <div key={index} className="flex items-center mt-2 space-x-2">
                  <Input
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => handleEmailChange(index, e.target.value)}
                  />
                  <Button
                    variant="ghost"
                    className="text-gray-500"
                    onClick={() => removeEmail(index)}
                  >
                    <X />
                  </Button>
                </div>
              ))}
              <Button
                variant="ghost"
                className="text-[#D22779] mt-2"
                onClick={addAnotherEmail}
              >
                + Add Another
              </Button>
            </div>

            {/* Send Invite Button */}
            <Button className="bg-[#D22779] text-white mt-4">
              Send Invite
            </Button>
          </div>

          {/* Save Button */}
          <div className="mt-6">
            <Button className="bg-[#D22779] w-full text-white">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
};

export default AddAssigneeModal;
