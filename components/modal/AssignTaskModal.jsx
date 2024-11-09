import { useState } from "react";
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
import { collection, addDoc } from "firebase/firestore";

const AssignTaskModal = ({
  open,
  setShowAssignTaskModal,
  selectedQuestionId,
  selectedCategory,
  inspectionId,
  inspectionDetails,
  onSaveAssignees,
  selectedOption
}) => {
  const [showAddAssigneeModal, setShowAddAssigneeModal] = useState(false);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(false);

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
        <DialogContent className="p-0">
          <div className="flex justify-between items-center border-b p-4">
            <DialogTitle>Assign Task</DialogTitle>
            <DialogClose asChild>
              <Button
                variant="outline"
                onClick={() => setShowAssignTaskModal(false)}
              >
                X
              </Button>
            </DialogClose>
          </div>

          {selectedQuestionId && (
            <div className="px-4">
              <p className="font-bold text-lg">Issue</p>
              <div className="border rounded-lg mt-4">
                <h2 className="font-bold text-lg capitalize bg-gray-100 px-4 py-2">
                  {selectedCategory}
                </h2>
                <ul className="mt-2 list-disc list-inside p-4">
                  <li>
                    {
                      inspectionDetails.entries?.[selectedCategory]?.find(
                        (q) => q.id === selectedQuestionId
                      )?.question
                    }
                  </li>
                  <p className="my-4">
                    <span className="px-4 py-2 rounded-lg border text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]">
                      {selectedOption}
                    </span>
                  </p>
                  {inspectionDetails.entries?.[selectedCategory]?.find(
                    (q) => q.id === selectedQuestionId
                  )?.note && (
                    <li>
                      <strong>Note/Comment:</strong>{" "}
                      {
                        inspectionDetails.entries?.[selectedCategory]?.find(
                          (q) => q.id === selectedQuestionId
                        )?.note
                      }
                    </li>
                  )}
                </ul>
              </div>

              {/* Section to display task details */}
              <div className="mt-6 bg-white rounded-lg">
                <p className="font-bold text-lg mb-4">Assignment details</p>
                <Table>
                  <TableBody>
                    <TableRow className="border-none">
                      <TableCell className="font-bold">Status</TableCell>
                      <TableCell>
                        <span className={`${getStatusClass(
                                    inspectionDetails.status
                                  )} px-4 py-2 rounded-lg border whitespace-normal break-words overflow-hidden capitalize text-ellipsis `}>
                          {inspectionDetails.status}
                        </span>
                      </TableCell>
                    </TableRow>
                    <TableRow className="border-none">
                      <TableCell className="font-bold">Facility Name</TableCell>
                      <TableCell>{inspectionDetails.facility.name}</TableCell>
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
                      <TableCell>{inspectionDetails.schedule}</TableCell>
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
              disabled={assignees.length === 0 || loading} // Disable button if no assignees or loading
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
