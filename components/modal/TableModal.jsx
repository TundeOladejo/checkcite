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
import { ScrollArea } from "@/components/ui/scroll-area";
import { DialogContent, DialogOverlay } from "@radix-ui/react-dialog";

export default function TableModal({
  row,
  fields,
  setSelectedRow,
  modalOpen,
  setModalOpen,
  isSingleFacility,
  isObject,
}) {
  if (!row) {
    return null;
  }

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
        return "";
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRow(null);
  };

  return (
    <Dialog open={modalOpen} onOpenChange={setModalOpen}>
      <DialogOverlay className="fixed inset-0 bg-black opacity-50" />
      <DialogContent className="fixed top-1/2 left-1/2 w-full max-w-md transform -translate-x-1/2 -translate-y-1/2 rounded-lg shadow-lg">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-start bg-[#D22779] text-white">
            <div className="grid gap-0.5">
              <CardTitle className="group flex items-center gap-2 text-xl capitalize">
                {row[fields.title] || "Record"}
              </CardTitle>
              <div className="text-sm">{row[fields.id] || "Id"}</div>
            </div>
          </CardHeader>

          <ScrollArea className="h-[400px] px-5 mb-4">
            <CardContent className="p-6 text-sm capitalize">
              {fields.dataFields.map((field, index) => (
                <>
                  {(field.key === "assignee" && isObject) ||
                  (field.key === "facility" && isSingleFacility) ||
                  (field.key === "location" && isSingleFacility) ? (
                    <div key={index} className="grid grid-cols-3 gap-4 mb-3">
                      <div className="font-semibold col-span-1">
                        {field.label}
                      </div>
                      <div className="text-muted-foreground col-span-2">
                        {row[field.key].name}
                      </div>
                    </div>
                  ) : field.key === "hasDvi" ? (
                    <div key={index} className="grid grid-cols-3 gap-4 mb-3">
                      <div className="font-semibold col-span-1">
                        {field.label}
                      </div>
                      <div className="text-muted-foreground col-span-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            row[field.key]
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {row[field.key] ? "DVI Enabled" : "No DVI"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      key={index}
                      className={`${
                        field.key === "summary"
                          ? "grid"
                          : "grid grid-cols-3 gap-4"
                      } mb-3`}
                    >
                      <div className="font-semibold col-span-1">
                        {field.label}
                      </div>
                      <div className="text-muted-foreground col-span-2">
                        <span
                          className={`${
                            field.key === "status"
                              ? `${getStatusClass(
                                  row[field.key]
                                )} px-4 py-2 rounded-lg border`
                              : ""
                          }`}
                        >
                          {row[field.key]}
                        </span>
                      </div>
                    </div>
                  )}

                  <Separator className="my-4" />
                </>
              ))}
            </CardContent>
          </ScrollArea>

          <CardFooter className="flex justify-end">
            <Button
              type="button"
              onClick={handleCloseModal}
              className="mt-4 bg-[#D22779]"
            >
              Close
            </Button>
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
