import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Table, TableRow, TableBody, TableCell } from "@/components/ui/table";
import AddAssigneeModal from "@/components/modal/AddAssigneeModal";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { doc, collection, addDoc, getDoc } from "firebase/firestore";

const AssignTaskModal = ({
  rowId,
  open,
  issueFacility,
  issueDueDate,
  setShowAssignTaskModal,
  selectedQuestionId,
  selectedCategory,
  onSaveAssignees,
  selectedOption,
}) => {
  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [flaggedIssues, setFlaggedIssues] = useState(null);
  const [showAddAssigneeModal, setShowAddAssigneeModal] = useState(false);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInspectionDetails = async () => {
      if (open && rowId) {
        try {
          const docRef = doc(db, "completed-inspection", rowId);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            setInspectionDetails(docSnap.data());
            setFlaggedIssues(docSnap.data().flaggedIssues);
          } else {
            console.log("No such document!");
          }
        } catch (error) {
          console.error("Error fetching document: ", error);
        }
      }
    };

    fetchInspectionDetails();
  }, [open, rowId]);

  const handleSaveAssignees = (emails) => {
    setAssignees(emails);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "active":
        return "text-[#01B348] bg-[#F0FBF4] border-[#E0F6E9]";
      case "ongoing":
        return "text-[#01B348] bg-[#F0FBF4] border-[#E0F6E9]";
      case "maintenance":
        return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
      case "pending":
        return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
      case "upcoming":
        return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
      case "inactive":
        return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
      case "resolved":
        return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
      case "queued":
        return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
      case "completed":
        return "text-[#048BE5] bg-[#F0F8FE] border-[#E0F1FB]";
      case "flagged":
        return "text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]";
      case "past-due":
        return "text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]";
      default:
        return ""; // No class for other statuses
    }
  };

  const handleAssignTask = async () => {
    if (!assignees.length) {
      toast.error("Please add at least one assignee.");
      return;
    }

    setLoading(true);
    try {
      // Save the task to Firestore
      await addDoc(collection(db, "issues"), {
        questionId: selectedQuestionId,
        category: selectedCategory,
        facility: {
          name: inspectionDetails.facility.name,
          value: inspectionDetails.facility.value,
        },
        assignees: assignees.map((email) => ({
          id: email.value,
          name: email.name,
        })),
        status: "pending",
        dueDate: inspectionDetails.schedule,
        inspectionId: inspectionId,
      });

      for (const assignee of assignees) {
        await fetch("/api/task-mail", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            assignee: assignee.name,
          }),
        });
      }
      onSaveAssignees(assignees);
      localStorage.setItem("assignees", JSON.stringify(assignees));

      setShowAssignTaskModal(false);
      toast.success("Task successfully assigned");
    } catch (error) {
      console.error("Error assigning task: ", error);
      toast.error("Failed to assign task.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={setShowAssignTaskModal}>
        <DialogTrigger asChild>
          <Button className="hidden">Open Modal</Button>
        </DialogTrigger>
        <DialogContent className="p-0 max-h-[80vh] overflow-y-auto">
          <div className="flex justify-between items-center border-b p-4">
            <DialogTitle>{issueFacility} Issues</DialogTitle>
            <DialogClose asChild>
              <Button
                variant="outline"
                onClick={() => setShowAssignTaskModal(false)}
              >
                X
              </Button>
            </DialogClose>
          </div>

          {inspectionDetails && (
            <div className="px-4">
              <p className="font-bold text-lg">Issue</p>
              <div className="border rounded-lg mt-4">
                {flaggedIssues.map((issue, index) => (
                  <div key={index}>
                    <h2 className="font-bold text-lg capitalize bg-gray-100 px-4 py-2">
                      {issue.category}
                    </h2>
                    <ul className="mt-2 list-disc list-inside p-4">
                      <li>{issue.question}</li>
                      <p className="my-4">
                        <span className="px-4 py-2 rounded-lg border text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]">
                          {issue.reason}
                        </span>
                      </p>
                      {issue.note && (
                        <li>
                          <strong>Note/Comment:</strong> {issue.note}
                        </li>
                      )}
                    </ul>
                  </div>
                ))}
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
                      <TableCell>{issueFacility}</TableCell>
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
                      <TableCell>{issueDueDate}</TableCell>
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

      {/* Render the Add Assignee Modal */}
      <AddAssigneeModal
        open={showAddAssigneeModal}
        onClose={() => setShowAddAssigneeModal(false)}
        onSave={handleSaveAssignees}
      />
    </div>
  );
};

export default AssignTaskModal;
