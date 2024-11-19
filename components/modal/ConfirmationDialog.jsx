import { Button } from "@/components/ui/button";
import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogDescription,
  DialogContent,
} from "@/components/ui/dialog";

const ConfirmationDialog = ({ isDialogOpen, onConfirm, onCancel }) => {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Dialog open={isDialogOpen} onClose={onCancel}>
      <DialogTitle className="hidden">Confirm Submission</DialogTitle>
      <DialogContent className="pt-12" aria-describedby="dialog-description">
        <DialogDescription className="text-[#54595E] text-lg">
          {" "}
          Are you sure you want to submit your inspection? This action cannot be
          undone.
        </DialogDescription>
        <div className="flex justify-end gap-4 mt-4">
          <Button
            onClick={onCancel}
            disabled={isLoading} // Disable button while loading
            size="xl"
            className="bg-white border border-[#D22779] text-[#D22779]"
          >
            Cancel
          </Button>

          <Button className="bg-[#D22779]" size="xl" disabled={isLoading} onClick={onConfirm}>
            {isLoading ? (
              <span className="relative flex h-4 w-4 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
              </span>
            ) : (
              "Complete Inspection"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmationDialog;
