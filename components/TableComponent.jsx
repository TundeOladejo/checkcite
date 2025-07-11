import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import TableModal from "./modal/TableModal";
import EditDataModal from "./modal/EditDataModal";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import AssignTaskModal from "./modal/AssignTaskModal";
import ViewIssueModal from "./modal/ViewIssueModal";
import ReportModal from "./modal/ReportModal";
import { toast } from "sonner";

// Utility function to generate a random color
const getRandomColor = () => {
  const colors = [
    "#F87171",
    "#60A5FA",
    "#FBBF24",
    "#34D399",
    "#A78BFA",
    "#F472B6",
    "#10B981",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Function to ensure text contrast
const getContrastingColor = (backgroundColor) => {
  const color = backgroundColor.substring(1); // Remove the '#'
  const rgb = parseInt(color, 16); // Convert to integer
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = (rgb >> 0) & 0xff;
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155 ? "#000000" : "#FFFFFF";
};

export default function TableComponent({
  dataHead,
  dataRows,
  dataFields,
  hasAction,
  handleDelete,
  handleUpdate,
  inputs,
  emptyStatusIcon,
  emptyStatusTitle,
  emptyStatusDescription,
  itemsPerPage = 10,
  userRole,
  isSingleFacility,
  isIssueTable = false,
  isReportTable = false,
  hasPagination = true,
  isInspectionTable = false,
  isAssigneeObject = true,
  addDviToFirebase,
  removeDviFromFirebase,
  routeUrl = "inspections",
  isIssueTableWithDvi = false,
  issueCollectionName = "Issue",
  issueImageCollectionName = "Issue",
  completedInspectionCollectionName = "CompletedInspection",
  onReassign,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewIssueModalOpen, setViewIssueModalOpen] = useState(false);
  const [showAssignTaskModal, setShowAssignTaskModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedRowIssueFacility, setSelectedRowIssueFacility] =
    useState(null);
  const [selectedRowIssueDueDate, setSelectedRowIssueDueDate] = useState(null);
  selectedRowIssueDueDate;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [inspectionId, setInspectionId] = useState("");
  const router = useRouter(); // Initialize the router
  const [showDVIDialog, setShowDVIDialog] = useState(false);
  const [dviAction, setDviAction] = useState(""); // 'add' or 'remove'

  const totalPages = Math.ceil(dataRows.length / itemsPerPage);
  const visiblePages = 5;
  const pageStart = Math.max(1, currentPage - Math.floor(visiblePages / 2));
  const pageEnd = Math.min(totalPages, pageStart + visiblePages - 1);

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const pages = [];
  for (let i = pageStart; i <= pageEnd; i++) {
    pages.push(i);
  }

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentDataRows = dataRows.slice(startIndex, endIndex);

  const handleViewDetails = (row) => {
    setSelectedRow(row);
    setModalOpen(true);
  };

  const handleViewInspection = (inspectionId) => {
    router.push(`/${routeUrl}/view-inspection?id=${inspectionId}`);
  };

  const openDVIDialog = (row, action) => {
    setSelectedRow(row);
    setDviAction(action);
    setShowDVIDialog(true);
  };

  const handleDviAction = async () => {
    try {
      let success = false;
      if (dviAction === "add") {
        success = await addDviToFirebase(selectedRow.id);
      } else {
        success = await removeDviFromFirebase(selectedRow.id);
      }

      if (success) {
        // Show success message
        toast.success(
          `DVI ${dviAction === "add" ? "added" : "removed"} successfully!`
        );
        setShowDVIDialog(false);
        // Optionally refresh your data here
      }
    } catch (error) {
      console.error("Error performing DVI action:", error);
      toast.error(`Failed to ${dviAction} DVI: ${error.message}`);
    }
  };

  const viewIssue = (row, issueFacility, issueDueDate, inspectionId) => {
    setSelectedRow(row);
    setSelectedRowIssueFacility(issueFacility);
    setSelectedRowIssueDueDate(issueDueDate);
    setInspectionId(inspectionId);
    setShowAssignTaskModal(true);
  };

  const viewReport = (row, issueFacility, inspectionId) => {
    setSelectedRow(row);
    setSelectedRowIssueFacility(issueFacility);
    setInspectionId(inspectionId);
    setShowReportModal(true);
  };

  const handleEdit = (row) => {
    setSelectedRow(row);
    setEditModalOpen(true);
  };

  const openDeleteDialog = (row) => {
    setSelectedRow(row);
    setIsDialogOpen(true);
  };

  const confirmDelete = () => {
    handleDelete(selectedRow);
    setIsDialogOpen(false);
  };

  // Function to determine status styling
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

  const startInspection = (inspectionId) => {
    router.push(`/${routeUrl}/start-inspection?id=${inspectionId}`);
  };

  const viewInspection = (inspectionId) => {
    router.push(`/${routeUrl}/view-inspection?id=${inspectionId}`);
  };

  const editInspection = (inspectionId) => {
    router.push(`/${routeUrl}/create-inspection?id=${inspectionId}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <ScrollArea className="w-full overflow-y-auto whitespace-nowrap rounded-md border">
        <div className="overflow-x-auto">
          <Table className="table-auto w-full divide-y divide-gray-200 bg-white shadow-md">
            <TableHeader>
              <TableRow className="bg-[#F9F9FA] text-gray-600 text-sm leading-normal">
                {dataHead.map((item, index) => (
                  <TableHead
                    className={item.label === "status" ? "w-40 px-4" : "px-4"}
                    key={index}
                  >
                    {item.label}
                  </TableHead>
                ))}
                {hasAction ? <TableHead></TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {dataRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={dataHead.length + 1}
                    className="text-center py-24"
                  >
                    <div className="flex flex-col">
                      <div className="flex justify-center text-center">
                        {emptyStatusIcon}
                      </div>
                      <p className="text-xl font-bold mt-2">
                        {emptyStatusTitle}
                      </p>
                      <p className="text-sm">{emptyStatusDescription}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                currentDataRows.map((row, index) => (
                  <TableRow
                    key={index}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      {
                        userRole !== "vendor" && isIssueTable
                          ? viewIssue(
                              row.id,
                              row.facility.name,
                              row.dueDate,
                              row.inspectionId
                            )
                          : userRole !== "vendor" && isIssueTableWithDvi
                          ? viewIssue(
                              row.id,
                              row.location.name,
                              row.dueDate,
                              row.inspectionId
                            )
                          : userRole !== "vendor" && isInspectionTable
                          ? handleViewInspection(row.id)
                          : userRole !== "vendor" && isReportTable
                          ? viewReport(
                              row.id,
                              row.facility.name,
                              row.inspectionId
                            )
                          : handleViewDetails(row);
                      }
                    }}
                  >
                    {dataHead.map((item, index) => (
                      <TableCell
                        key={index}
                        className={`px-3 py-3 font-medium text-sm capitalize ${
                          item.key === "status" ? "w-40" : "max-w-[400px]"
                        }`}
                      >
                        {item.key === "name" ? (
                          <div className="flex items-center gap-3">
                            {/* <Image
                              src={row[item.key].image}
                              alt={row[item.key].name}
                              width={48}
                              height={48}
                              className="w-10 h-10 rounded-full"
                            /> */}
                            <div className="flex flex-col max-w-[400px]">
                              {/* <span
                                className="font-semibold truncate"
                                title={row[item.key].name}
                              >
                                {row[item.key].name}
                              </span> */}
                              <span
                                className="text-sm text-gray-500 truncate"
                                title={row[item.key].email}
                              >
                                {row[item.key].email}
                              </span>
                            </div>
                          </div>
                        ) : (item.key === "facility" && isSingleFacility) ||
                          item.key === "assignee" ? (
                          <div className="flex items-center gap-3">
                            <span
                              className="text-sm whitespace-normal break-words overflow-hidden text-ellipsis"
                              title={row[item.key].name}
                            >
                              {row[item.key].name}
                            </span>
                          </div>
                        ) : item.key === "hasDvi" ? (
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              row[item.key]
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {row[item.key] ? "Enabled" : "Disabled"}
                          </span>
                        ) : item.key === "email" ? (
                          <div className="flex items-center gap-3">
                            {/* Avatar with initial */}
                            <div
                              style={{
                                backgroundColor: getRandomColor(),
                                color: getContrastingColor(getRandomColor()),
                              }}
                              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg"
                            >
                              {row[item.key][0].toUpperCase()}
                            </div>
                            <div className="flex flex-col max-w-[400px]">
                              <span className="font-semibold truncate">
                                {row[item.key].split("@")[0]}
                              </span>
                              <span
                                className="text-sm text-gray-500 truncate lowercase"
                                title={row[item.key]}
                              >
                                {row[item.key]}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span
                            className={`${
                              item.key === "status"
                                ? `${getStatusClass(
                                    row[item.key]
                                  )} px-2 md:px-4 py-2 rounded-lg border whitespace-nowrap`
                                : ""
                            } overflow-hidden`}
                          >
                            {item.key === "id" ||
                            item.key === "schedule" ||
                            item.key === "groupEmail" ||
                            item.key === "dueDate" ||
                            item.key === "score" ||
                            item.key === "locationName" ||
                            item.key === "role_name" ||
                            item.key === "users_num" ||
                            item.key === "created_on" ||
                            item.key === "organizationName" ||
                            item.key === "serialNumber" ||
                            item.key === "reportedAt" ||
                            item.key === "description" ||
                            item.key === "reportedFrom" ||
                            item.key === "inspectionCount" ||
                            item.key === "categoryStatus" ||
                            item.key === "category" ||
                            item.key === "location" ||
                            item.key === "issueHandler" ||
                            item.key === "isReassigned" ||
                            item.key === "hasDvi" ||
                            item.key === "createdAt" ||
                            item.key === "make" ||
                            item.key === "model" ||
                            item.key === "year" ||
                            item.key === "bodyType" ||
                            item.key === "condition" ||
                            item.key === "gearBox" ||
                            item.key === "engineHorsePower" ||
                            item.key === "bodyColor" ||
                            item.key === "mileage" ||
                            item.key === "wheelBase" ||
                            item.key === "chasis" ||
                            item.key === "driveWheel" ||
                            item.key === "vin"
                              ? row[item.key]
                              : row[item.key].replace(/-/g, " ")}
                          </span>
                        )}
                      </TableCell>
                    ))}

                    {hasAction ? (
                      <TableCell>
                        {userRole === "inspector" ? (
                          row.status === "completed" ||
                          row.status === "flagged" ? null : (
                            <Button
                              className="bg-[#D22779]"
                              onClick={(e) => {
                                e.stopPropagation();
                                startInspection(row.id); // Call a function to start the inspection
                              }}
                              disabled={new Date(row.schedule) > new Date()}
                            >
                              Start Inspection
                            </Button>
                          )
                        ) : row.status === "flagged" ||
                          row.status === "completed" ||
                          row.status === "past-due" ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                              >
                                <MoreVertical className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDeleteDialog(row);
                                }}
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                              >
                                <MoreVertical className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              {userRole == "super-admin" && (
                                <>
                                  {!row.hasDvi ? (
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openDVIDialog(row, "add");
                                      }}
                                    >
                                      Add DVI
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openDVIDialog(row, "remove");
                                      }}
                                    >
                                      Remove DVI
                                    </DropdownMenuItem>
                                  )}
                                </>
                              )}

                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  {
                                    userRole === "vendor" && isInspectionTable
                                      ? viewInspection(row.id)
                                      : userRole === "admin" &&
                                        isInspectionTable
                                      ? editInspection(row.id)
                                      : handleEdit(row);
                                  }
                                }}
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDeleteDialog(row);
                                }}
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {hasPagination && totalPages > 1 && (
        <Pagination>
          <PaginationContent className="w-full flex justify-between text-sm">
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className={"border rounded-lg"}
              />
            </PaginationItem>
            <div className="flex gap-2">
              {pages.map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    onClick={() => goToPage(page)}
                    isActive={page === currentPage}
                    className={
                      page === currentPage
                        ? "bg-[#D22779] text-white"
                        : "border text-gray-500"
                    }
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}
            </div>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className={"border rounded-lg"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <TableModal
        row={selectedRow}
        fields={dataFields}
        setSelectedRow={setSelectedRow}
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        isSingleFacility={isSingleFacility}
        isObject={isAssigneeObject}
      />
      <EditDataModal
        dialogBtnTitle="Edit Record"
        row={selectedRow}
        fields={dataFields}
        selectedRow={selectedRow}
        isOpen={editModalOpen}
        setIsOpen={setEditModalOpen}
        onSubmit={handleUpdate}
        inputs={inputs}
      />

      <AssignTaskModal
        rowId={selectedRow}
        open={showAssignTaskModal}
        setShowAssignTaskModal={setShowAssignTaskModal}
        issueFacility={selectedRowIssueFacility}
        issueDueDate={selectedRowIssueDueDate}
        inspectionId={inspectionId}
        issueCollectionName={issueCollectionName}
        issueImageCollectionName={issueImageCollectionName}
        completedInspectionCollectionName={completedInspectionCollectionName}
        onReassign={onReassign}
      />

      <ReportModal
        rowId={selectedRow}
        open={showReportModal}
        setShowReportModal={setShowReportModal}
        issueFacility={selectedRowIssueFacility}
        inspectionId={inspectionId}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this item? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDVIDialog} onOpenChange={setShowDVIDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dviAction === "add" ? "Add DVI" : "Remove DVI"}
            </DialogTitle>
            <DialogDescription>
              {dviAction === "add"
                ? "This will enable DVI for this organization. Continue?"
                : "This will disable DVI for this organization. Continue?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowDVIDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleDviAction}>
              {dviAction === "add" ? "Add DVI" : "Remove DVI"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
