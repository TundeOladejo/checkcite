import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog } from "@/components/ui/dialog";
import { DialogContent, DialogOverlay } from "@radix-ui/react-dialog";

export default function TableModal({
  row,
  fields,
  setSelectedRow,
  modalOpen,
  setModalOpen,
}) {
  if (!row) {
    return null;
  }

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRow(null);
  };

  return (
    <Dialog open={modalOpen} onOpenChange={setModalOpen}>
      <DialogOverlay className="fixed inset-0 bg-black opacity-50" />
      <DialogContent className="fixed top-1/2 left-1/2 w-full max-w-md transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-lg">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-start bg-muted/50">
            <div className="grid gap-0.5">
              <CardTitle className="group flex items-center gap-2 text-lg">
                {row[fields.title] || "Title"}
              </CardTitle>
              <div>{row[fields.subtitle] || "Subtitle"}</div>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <div>
                {" "}
                <span className="font-semibold">ID: </span>
                {row[fields.id] || "ID"}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 text-sm">
            {fields.dataFields.map((field, index) => (
              <>
                <div
                  key={index}
                  className={`${
                    field.key === "summary" ||
                    field.key === "meetingSummary" ||
                    field.key === "remark"
                      ? "grid"
                      : "grid grid-cols-2 gap-4"
                  } mb-3`}
                >
                  <div className="font-semibold">{field.label}</div>
                  <div className="text-muted-foreground">
                    {row[field.key] || "N/A"}
                  </div>
                </div>
                <Separator className="my-4" />
              </>
            ))}
          </CardContent>

          <CardFooter className="flex justify-end">
            <Button onClick={handleCloseModal} className="mt-4">
              Close
            </Button>
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
