import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogTitle,
    DialogClose,
} from "@/components/ui/dialog";
import { Table, TableRow, TableBody, TableCell } from "@/components/ui/table";
import { DialogOverlay } from "@radix-ui/react-dialog";
import { db } from "@/lib/firebase"; // Ensure you’ve set up Firebase
import { collection, doc, getDoc } from "firebase/firestore";

const ViewIssueModal = ({
  row,
  fields,
  setSelectedRow,
  modalOpen,
  setModalOpen,
  isSingleFacility,
  issueCollectionName = "completed-inspection"
}) => {
  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInspectionDetails = async () => {
      if (modalOpen && row?.id) {
        try {
          const docRef = doc(db, issueCollectionName, row.id);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            setInspectionDetails(docSnap.data());
          } else {
            console.log("No such document!");
          }
        } catch (error) {
          console.error("Error fetching document: ", error);
        }
      }
    };

    fetchInspectionDetails();
  }, [modalOpen, row]);

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRow(null);
  };

  if (!inspectionDetails) return null;

  return (
    <Dialog open={modalOpen} onOpenChange={setModalOpen}>
      <DialogOverlay className="fixed inset-0 bg-black opacity-50" />
      <DialogContent className="fixed top-1/2 left-1/2 w-full max-w-md transform -translate-x-1/2 -translate-y-1/2 rounded-lg shadow-lg">
        <div className="flex justify-between items-center border-b p-4">
          <DialogTitle>Assign Task</DialogTitle>
          <DialogClose asChild>
            <Button variant="outline" onClick={handleCloseModal}>
              X
            </Button>
          </DialogClose>
        </div>

        {inspectionDetails && (
          <div className="px-4">
            <p className="font-bold text-lg">Issue</p>
            <div className="border rounded-lg mt-4">
              <h2 className="font-bold text-lg capitalize bg-gray-100 px-4 py-2">
                {inspectionDetails.category}
              </h2>
              <ul className="mt-2 list-disc list-inside p-4">
                <li>{inspectionDetails.issueDescription}</li>
                <p className="my-4">
                  <span className="px-4 py-2 rounded-lg border text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]">
                    {inspectionDetails.status}
                  </span>
                </p>
                {inspectionDetails.note && (
                  <li>
                    <strong>Note/Comment:</strong> {inspectionDetails.note}
                  </li>
                )}
              </ul>
            </div>

            <div className="mt-6 bg-white rounded-lg">
              <p className="font-bold text-lg mb-4">Assignment details</p>
              <Table>
                <TableBody>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Status</TableCell>
                    <TableCell>
                      <span className="px-4 py-2 rounded-lg border text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]">
                        {inspectionDetails.assignmentStatus || "Pending"}
                      </span>
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Facility Name</TableCell>
                    <TableCell className="capitalize">{inspectionDetails.facilityName}</TableCell>
                  </TableRow>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Assign to</TableCell>
                    <TableCell>
                      {assignees.length > 0 ? (
                        <div className="flex items-center space-x-2">
                          {assignees.map((email, index) => (
                            <span key={index} className="text-gray-700">
                              {email.name}
                            </span>
                          ))}
                          <Button
                            variant="ghost"
                            className="text-[#D22779]"
                            onClick={() => setShowAddAssigneeModal(true)}
                          >
                            +
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          className="text-[#D22779]"
                          onClick={() => setShowAddAssigneeModal(true)}
                        >
                          Add Assignee
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Due Date</TableCell>
                    <TableCell>{inspectionDetails.dueDate}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <div className="p-4">
          <Button
            className={`bg-[#D22779] w-full text-white ${
              assignees.length === 0 ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={handleAssignTask}
            disabled={assignees.length === 0 || loading}
          >
            {loading ? "Assigning..." : "Assign Task"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewIssueModal;
