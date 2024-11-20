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
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";
import { toast } from "sonner";

const AssignTaskModal = ({
  rowId,
  open,
  inspectionId,
  issueFacility,
  issueDueDate,
  setShowAssignTaskModal,
}) => {
  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch data from Firestore
  const fetchInspectionDetails = async () => {
    if (open && rowId) {
      try {
        const docRef = doc(db, "issues", rowId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setInspectionDetails(data);
          setFlaggedIssues(data.flaggedIssues || []);
        }
      } catch (error) {
        console.error("Error fetching document: ", error);
      }
    }
  };

  useEffect(() => {
    fetchInspectionDetails();
  }, [open, rowId]);

  const handleMarkAsDone = (index) => {
    const updatedIssues = [...flaggedIssues];
    updatedIssues[index].status =
      updatedIssues[index].status === "done" ? "not-done" : "done";
    setFlaggedIssues(updatedIssues);
    saveStatusToFirebase(updatedIssues);
  };

  const saveStatusToFirebase = async (updatedIssues) => {
    try {
      const docRef = doc(db, "completed-inspection", inspectionId);
      const issueRef = doc(db, "issues", rowId);
      await updateDoc(docRef, {
        flaggedIssues: updatedIssues,
      });
      await updateDoc(issueRef, {
        flaggedIssues: updatedIssues,
      });
    } catch (error) {
      console.error("Error saving status: ", error);
      toast.error("Failed to save status.");
    }
  };

  const isAllDone = flaggedIssues.every((issue) => issue.status === "done");

  const handleResolveIssue = async () => {
    // Ensure flaggedIssues is an array and rowId is defined
    if (!Array.isArray(flaggedIssues) || flaggedIssues.length === 0) {
      console.error("No flagged issues found.");
      toast.error("No flagged issues found.");
      return;
    }

    if (!rowId) {
      console.error("Inspection ID is undefined.");
      toast.error("Inspection ID is missing.");
      return;
    }

    if (!isAllDone) {
      toast.error("Please mark all issues as done before resolving.");
      return;
    }

    try {
      setLoading(true);

      // Update each issue to "done"
      const issueRef = doc(db, "issues", rowId); // Ensure issue.id is valid
      await setDoc(issueRef, {
        assignee: inspectionDetails.assignee,
        dueDate: inspectionDetails.dueDate,
        facility: inspectionDetails.facility,
        flaggedIssues: inspectionDetails.flaggedIssues,
        inspectionId: inspectionDetails.inspectionId,
        status: "resolved",
        type: inspectionDetails.type,
        resolvedAt: new Date(),
      });

      // Update the completed inspection to "resolved"
      const inspectionRef = doc(db, "completed-inspection", inspectionId);
      await updateDoc(inspectionRef, {
        status: "resolved",
        resolvedAt: new Date(),
      });

      toast.success("All issues resolved and inspection marked as resolved.");
      setShowAssignTaskModal(false);
      await fetchInspectionDetails();
    } catch (error) {
      console.error("Error resolving issue:", error);
      toast.error("Failed to resolve the issue.");
    } finally {
      setLoading(false);
    }
  };

  return (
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
                    {/* Mark as Done Button */}
                    <Button
                      className={`${
                        issue.status === "done"
                          ? "bg-[#4CAF50] text-white"
                          : "bg-white text-[#2196F3] border border-[#2196F3]"
                      } text-sm`}
                      onClick={() => handleMarkAsDone(index)}
                    >
                      {issue.status === "done" ? "Fixed" : "Mark as fixed"}
                    </Button>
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
                    {/* <TableRow className="border-none">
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
                    </TableRow> */}
                    <TableRow className="border-none">
                      <TableCell className="font-bold">Due Date</TableCell>
                      <TableCell>{issueDueDate}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

            <div className="py-4">
              <Button
                className={`bg-[#D22779] text-white ${
                  !isAllDone ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={handleResolveIssue}
                disabled={!isAllDone || loading}
              >
                {loading ? "Submitting..." : "Resolve Issue"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AssignTaskModal;
