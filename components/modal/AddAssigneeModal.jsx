import { useEffect, useState } from "react";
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
import { z } from "zod";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ComboBox } from "@/components/ComboBox"; // Adjust the path as needed
import { toast } from "sonner";

const externalEmailSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
});

const AddAssigneeModal = ({ open, onClose, onSave }) => {
  const [invites, setInvites] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [externalEmails, setExternalEmails] = useState([""]);
  const [searchTerm, setSearchTerm] = useState("");
  const [saveDisabled, setSaveDisabled] = useState(true);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInvites = async () => {
      try {
        const invitesQuery = query(
          collection(db, "invites"),
          where("role", "==", "vendor")
        );
        const querySnapshot = await getDocs(invitesQuery);
        const invitesList = querySnapshot.docs.map((doc) => ({
          value: doc.id,
          name: doc.data().email,
          ...doc.data(),
        }));
        setInvites(invitesList);
      } catch (error) {
        console.error("Error fetching invites:", error);
      }
    };

    fetchInvites();
  }, []);

  useEffect(() => {
    const hasSelectedUsers = selectedUsers.length > 0;
    const hasValidExternalEmails = externalEmails.some(
      (email) => email.trim() !== ""
    );
    setSaveDisabled(!(hasSelectedUsers || hasValidExternalEmails));
  }, [selectedUsers, externalEmails]);

  const handleUserSelect = (userEmail) => {
    const selectedInvite = invites.find((invite) => invite.name === userEmail);
    setSelectedUsers((prevSelected) =>
      prevSelected.includes(selectedInvite)
        ? prevSelected.filter((user) => user !== selectedInvite)
        : [...prevSelected, selectedInvite]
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

  const handleSave = () => {
    const selectedEmails = [
      ...selectedUsers.map((user) => ({ name: user.name, value: user.value })),
      ...externalEmails
        .filter((email) => email)
        .map((email) => ({ name: email, value: email })),
    ];

    // Store in localStorage
    localStorage.setItem(
      "addAssigneeData",
      JSON.stringify({
        selectedUsers,
        externalEmails,
      })
    );

    onSave(selectedEmails);
    onClose();
  };

  const validateInvites = () => {
    const validationErrors = externalEmails.map((externalEmail, index) => {
      const result = externalEmailSchema.safeParse(externalEmail);
      if (!result.success) {
        const errorMessages = result.error.issues.reduce((acc, issue) => {
          acc[issue.path[0]] = issue.message;
          return acc;
        }, {});
        return errorMessages;
      }
      return null;
    });

    setErrors(validationErrors);
    return validationErrors.every((err) => err === null);
  };

  const handleSubmit = async () => {
    const isValid = validateInvites;

    // setLoading(true);

    if (isValid) {
      try {
        // const updatedSelectedUsers = [...selectedUsers];
        for (const externalEmail of externalEmails) {
          // Generate a random password for the user
          const password = Math.random().toString(36).slice(-8);
          // Send email using API route
          await fetch('/api/send-invite', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: externalEmail,
            password: password,
            role: "vendor",
            facilities: [],
            }),
          });
        }

        // setSelectedUsers(updatedSelectedUsers);
        toast.success('Invites saved and email(s) sent successfully!');
        setLoading(true);
      } catch (error) {
        toast.error('Error saving invites or sending emails:', error);
      } finally {
        setLoading(false);
      }
    } else {
      console.log('Validation errors:', errors);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="p-6">
        <div className="flex justify-between items-center border-b pb-4">
          <DialogTitle>Select User</DialogTitle>
          <DialogClose asChild>
            <Button variant="outline" onClick={onClose}>
              <X />
            </Button>
          </DialogClose>
        </div>

        <div className="mt-4">
          <ComboBox
            comboBoxData={invites}
            searchQuery={searchTerm}
            value={searchTerm}
            onSelect={handleUserSelect}
            onChange={(e) => setSearchTerm(e.target.value)} // Set the search term
          />

          <div className="mt-6">
            <p className="font-semibold">Selected Users</p>
            {selectedUsers.map((user) => (
              <div key={user.value} className="flex items-center space-x-2 mt-2">
                <Checkbox checked disabled />
                <span>{user.name}</span>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <p className="font-semibold">Assign to External User</p>
            {externalEmails.map((externalEmail, index) => (
              <div key={index} className="flex items-center mt-2 space-x-2">
                <Input
                  placeholder="Enter email address"
                  value={externalEmail.email}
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

          {/* <Button className="bg-[#D22779] text-white mt-4" onClick={handleSubmit} >Send Invite</Button> */}

          <Button
            className="bg-[#D22779] text-white mt-4"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
                <span className="relative flex h-4 w-4 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                </span>
              ) : (
                "Send Invite"
              )}
          </Button>
        </div>

        <div className="mt-6">
          <Button
            className="bg-[#D22779] w-full text-white"
            onClick={handleSave}
            disabled={saveDisabled}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddAssigneeModal;
