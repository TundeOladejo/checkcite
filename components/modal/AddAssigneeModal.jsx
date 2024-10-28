// import { useEffect, useState } from "react";
// import { Button } from "@/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogTitle,
//   DialogClose,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Checkbox } from "@/components/ui/checkbox";
// import { X } from "lucide-react";
// import { collection, getDocs, query, where } from "firebase/firestore";
// import { db } from "@/lib/firebase";
// import { ComboBox } from "@/components/ComboBox"; // Adjust the path as needed

// const AddAssigneeModal = ({ open, onClose, onSave }) => {
//   const [invites, setInvites] = useState([]);
//   const [selectedUsers, setSelectedUsers] = useState([]);
//   const [externalEmails, setExternalEmails] = useState([""]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [saveDisabled, setSaveDisabled] = useState(true);

//   useEffect(() => {
//     const fetchInvites = async () => {
//       try {
//         const invitesQuery = query(
//           collection(db, "invites"),
//           where("role", "==", "vendor")
//         );
//         const querySnapshot = await getDocs(invitesQuery);
//         const invitesList = querySnapshot.docs.map((doc) => ({
//           value: doc.id,
//           name: doc.data().email,
//           ...doc.data(),
//         }));
//         setInvites(invitesList);
//       } catch (error) {
//         console.error("Error fetching invites:", error);
//       }
//     };

//     fetchInvites();
//   }, []);

//   useEffect(() => {
//     const storedData = JSON.parse(localStorage.getItem("addAssigneeData"));
//     if (storedData) {
//       setSelectedUsers(storedData.selectedUsers || []);
//       setExternalEmails(storedData.externalEmails || [""]);
//     }
//   }, []);

//   useEffect(() => {
//     const hasSelectedUsers = selectedUsers.length > 0;
//     const hasValidExternalEmails = externalEmails.some(
//       (email) => email.trim() !== ""
//     );
//     setSaveDisabled(!(hasSelectedUsers || hasValidExternalEmails));
//   }, [selectedUsers, externalEmails]);

//   const handleUserSelect = (userEmail) => {
//     const selectedInvite = invites.find((invite) => invite.email === userEmail);
//     setSelectedUsers((prevSelected) =>
//       prevSelected.includes(selectedInvite)
//         ? prevSelected.filter((user) => user !== selectedInvite)
//         : [...prevSelected, selectedInvite]
//     );
//   };

//   const handleEmailChange = (index, value) => {
//     const newEmails = [...externalEmails];
//     newEmails[index] = value;
//     setExternalEmails(newEmails);
//   };

//   const addAnotherEmail = () => {
//     setExternalEmails([...externalEmails, ""]);
//   };

//   const removeEmail = (index) => {
//     const newEmails = externalEmails.filter((_, i) => i !== index);
//     setExternalEmails(newEmails);
//   };

//   const handleSave = () => {
//     const selectedEmails = [
//       ...selectedUsers.map((user) => ({ name: user.name, value: user.value })),
//       ...externalEmails
//         .filter((email) => email)
//         .map((email) => ({ name: email, value: email })),
//     ];

//     // Store in localStorage
//     localStorage.setItem(
//       "addAssigneeData",
//       JSON.stringify({
//         selectedUsers,
//         externalEmails,
//       })
//     );

//     onSave(selectedEmails);
//     onClose();
//   };

//   return (
//     <Dialog open={open} onOpenChange={onClose}>
//       <DialogContent className="p-6">
//         <div className="flex justify-between items-center border-b pb-4">
//           <DialogTitle>Select user</DialogTitle>
//           <DialogClose asChild>
//             <Button variant="outline" onClick={onClose}>
//               <X />
//             </Button>
//           </DialogClose>
//         </div>

//         <div className="mt-4">
//           <ComboBox
//             comboBoxData={invites}
//             searchQuery={searchTerm}
//             value={selectedUsers.length > 0 ? selectedUsers[0]?.email : ""}
//             onSelect={handleUserSelect}
//           />

//           <div className="mt-6">
//             <p className="font-semibold">Selected users</p>
//             {selectedUsers.map((user) => (
//               <div key={user.id} className="flex items-center space-x-2 mt-2">
//                 <Checkbox checked disabled />
//                 <span>{user.email}</span>
//               </div>
//             ))}
//           </div>

//           <div className="mt-6">
//             <p className="font-semibold">Assign to external user</p>
//             {externalEmails.map((email, index) => (
//               <div key={index} className="flex items-center mt-2 space-x-2">
//                 <Input
//                   placeholder="Enter email address"
//                   value={email}
//                   onChange={(e) => handleEmailChange(index, e.target.value)}
//                 />
//                 <Button
//                   variant="ghost"
//                   className="text-gray-500"
//                   onClick={() => removeEmail(index)}
//                 >
//                   <X />
//                 </Button>
//               </div>
//             ))}
//             <Button
//               variant="ghost"
//               className="text-[#D22779] mt-2"
//               onClick={addAnotherEmail}
//             >
//               + Add Another
//             </Button>
//           </div>

//           <Button className="bg-[#D22779] text-white mt-4">Send Invite</Button>
//         </div>

//         <div className="mt-6">
//           <Button
//             className="bg-[#D22779] w-full text-white"
//             onClick={handleSave}
//             disabled={saveDisabled}
//           >
//             Save
//           </Button>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default AddAssigneeModal;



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
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ComboBox } from "@/components/ComboBox"; // Adjust the path as needed

const AddAssigneeModal = ({ open, onClose, onSave }) => {
  const [invites, setInvites] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [externalEmails, setExternalEmails] = useState([""]);
  const [searchTerm, setSearchTerm] = useState("");
  const [saveDisabled, setSaveDisabled] = useState(true);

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

          <Button className="bg-[#D22779] text-white mt-4">Send Invite</Button>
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
