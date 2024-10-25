import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import AddAssigneeModal from "@/components/modal/AddAssigneeModal";

const AssignTaskModal = ({ open, setShowAssignTaskModal, selectedQuestionId, selectedCategory, inspectionDetails }) => {
  const [showAddAssigneeModal, setShowAddAssigneeModal] = useState(false);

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
              <Button variant="outline" onClick={() => setShowAssignTaskModal(false)}>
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
                  <p className="my-4">Bad</p>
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
                      <TableCell>Pending</TableCell>
                    </TableRow>
                    <TableRow className="border-none">
                      <TableCell className="font-bold">Facility Name</TableCell>
                      <TableCell>{inspectionDetails.facility.name}</TableCell>
                    </TableRow>
                    <TableRow className="border-none">
                      <TableCell className="font-bold">Assign to</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          className="text-[#D22779]"
                          onClick={() => setShowAddAssigneeModal(true)}
                        >
                          Add Assignee
                        </Button>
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
              className="bg-[#D22779] w-full text-white"
              onClick={() => {
                console.log(`Task assigned for question ID: ${selectedQuestionId}, category: ${selectedCategory}`);
                setShowAssignTaskModal(false);
              }}
            >
              Assign Task
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Render the Add Assignee Modal */}
      <AddAssigneeModal open={showAddAssigneeModal} onClose={() => setShowAddAssigneeModal(false)} />
    </div>
  );
};

export default AssignTaskModal;
