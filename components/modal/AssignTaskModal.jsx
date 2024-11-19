import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";

const AssignTaskModal = ({
  rowId,
  open,
  issueFacility,
  issueDueDate,
  setShowAssignTaskModal,
}) => {
  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch data from Firestore
  useEffect(() => {
    const fetchInspectionDetails = async () => {
      if (open && rowId) {
        try {
          const docRef = doc(db, "completed-inspection", rowId);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            setInspectionDetails(docSnap.data());
            setFlaggedIssues(docSnap.data().flaggedIssues || []);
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

  const handleMarkAsDone = (index) => {
    const updatedIssues = [...flaggedIssues];
    updatedIssues[index].status = updatedIssues[index].status === "done" ? "not-done" : "done";
    setFlaggedIssues(updatedIssues);
    saveStatusToFirebase(updatedIssues);
  };

  const saveStatusToFirebase = async (updatedIssues) => {
    try {
      const docRef = doc(db, "completed-inspection", rowId);
      await updateDoc(docRef, {
        flaggedIssues: updatedIssues,
      });
    } catch (error) {
      console.error("Error saving status: ", error);
      toast.error("Failed to save status.");
    }
  };

  const isAllDone = flaggedIssues.every((issue) => issue.status === "done");

  const handleResolveIssue = async () => {
    // Check if all flagged issues are marked as "done"
    const allDone = flaggedIssues.every(issue => issue.status === "done");

    if (!allDone) {
      toast.error("Please mark all issues as done before resolving.");
      return;
    }

    try {
      setLoading(true);

      // 1. Update each issue in the "issues" table to mark them as resolved
      for (const issue of flaggedIssues) {
        const issueRef = doc(db, "issues", issue.id); // Assuming "id" is the identifier for each issue
        await updateDoc(issueRef, {
          status: "resolved", // Mark issue as done
          resolvedAt: new Date(), // Optional: Add a timestamp for when the issue was resolved
        });
      }

      // 2. After all issues are resolved, update the "completed-inspection" table
      const inspectionCompletedRef = doc(db, "completed-inspection", rowId); // Get the inspection reference
      await updateDoc(inspectionCompletedRef, {
        status: "resolved", // Mark the inspection as resolved
        resolvedAt: new Date(), // Optional: Add a timestamp of when the inspection was resolved
      });

      const inspectionRef = doc(db, "inspections", rowId); // Get the inspection reference
      await updateDoc(inspectionRef, {
        status: "resolved", // Mark the inspection as resolved
        resolvedAt: new Date(), // Optional: Add a timestamp of when the inspection was resolved
      });
      // Show success notification
      toast.success("All issues resolved and inspection marked as resolved.");

      // Optionally close the modal or perform other necessary actions
      setShowAssignTaskModal(false);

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
            <Button variant="outline" onClick={() => setShowAssignTaskModal(false)}>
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
                    className={`${issue.status === "done" ? "bg-[#4CAF50] text-white" : "bg-white text-[#2196F3] border border-[#2196F3]"}`}
                    onClick={() => handleMarkAsDone(index)}
                  >
                    {issue.status === "done" ? "Fixed" : "Mark as fixed"}
                  </Button>
                  </ul>
                </div>
              ))}
            </div>

            <div className="p-4">
              <Button
                className={`bg-[#D22779] text-white ${!isAllDone ? "opacity-50 cursor-not-allowed" : ""}`}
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
