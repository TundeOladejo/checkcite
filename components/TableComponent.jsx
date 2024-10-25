// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { MoreVertical } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
// import TableModal from "./modal/TableModal";
// import EditDataModal from "./modal/EditDataModal";

// // Utility function to generate a random color
// const getRandomColor = () => {
//   const colors = [
//     "#F87171",
//     "#60A5FA",
//     "#FBBF24",
//     "#34D399",
//     "#A78BFA",
//     "#F472B6",
//     "#10B981",
//   ];
//   return colors[Math.floor(Math.random() * colors.length)];
// };

// // Function to ensure text contrast
// const getContrastingColor = (backgroundColor) => {
//   const color = backgroundColor.substring(1); // Remove the '#'
//   const rgb = parseInt(color, 16); // Convert to integer
//   const r = (rgb >> 16) & 0xff;
//   const g = (rgb >> 8) & 0xff;
//   const b = (rgb >> 0) & 0xff;
//   const brightness = (r * 299 + g * 587 + b * 114) / 1000;
//   return brightness > 155 ? "#000000" : "#FFFFFF";
// };

// export default function TableComponent({
//   dataHead,
//   dataRows,
//   dataFields,
//   hasAction,
//   handleDelete,
//   onEditModalSubmit,
//   inputs,
//   emptyStatusIcon,
//   emptyStatusTitle,
//   emptyStatusDescription,
//   userRole,
//   isSingleFacility,
//   isSubmittingEditModal,
//   hasPagination = true // Default to true
// }) {
//   const [currentPage, setCurrentPage] = useState(1);
//   const [modalOpen, setModalOpen] = useState(false);
//   const [editModalOpen, setEditModalOpen] = useState(false);
//   const [selectedRow, setSelectedRow] = useState(null);
//   const itemsPerPage = 10;
//   const router = useRouter(); // Initialize the router

//   const totalPages = Math.ceil(dataRows.length / itemsPerPage);
//   const visiblePages = 5;
//   const pageStart = Math.max(1, currentPage - Math.floor(visiblePages / 2));
//   const pageEnd = Math.min(totalPages, pageStart + visiblePages - 1);

//   const goToPage = (pageNumber) => {
//     if (pageNumber >= 1 && pageNumber <= totalPages) {
//       setCurrentPage(pageNumber);
//     }
//   };

//   const goToPreviousPage = () => {
//     if (currentPage > 1) {
//       setCurrentPage(currentPage - 1);
//     }
//   };

//   const goToNextPage = () => {
//     if (currentPage < totalPages) {
//       setCurrentPage(currentPage + 1);
//     }
//   };

//   const pages = [];
//   for (let i = pageStart; i <= pageEnd; i++) {
//     pages.push(i);
//   }

//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = startIndex + itemsPerPage;
//   const currentDataRows = dataRows.slice(startIndex, endIndex);

//   const handleViewDetails = (row) => {
//     setSelectedRow(row);
//     setModalOpen(true);
//   };

//   const handleEdit = (row) => {
//     setSelectedRow(row);
//     setEditModalOpen(true);
//   };

//   // Function to determine status styling
//   const getStatusClass = (status) => {
//     switch (status) {
//       case "active":
//         return "text-[#01B348] bg-[#F0FBF4] border-[#E0F6E9]";
//       case "ongoing":
//         return "text-[#01B348] bg-[#F0FBF4] border-[#E0F6E9]";
//       case "maintenance":
//         return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
//       case "pending":
//         return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
//       case "upcoming":
//         return "text-[#D49502] bg-[#FEFAF0] border-[#FDF4E0]";
//       case "inactive":
//         return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
//       case "resolved":
//         return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
//       case "queued":
//         return "text-[#4E5D6C] bg-[#F9F9FA] border-[#F2F2F2]";
//       case "completed":
//         return "text-[#048BE5] bg-[#F0F8FE] border-[#E0F1FB]";
//       case "flagged":
//         return "text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]";
//       case "past-due":
//         return "text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]";
//       default:
//         return ""; // No class for other statuses
//     }
//   };

//   const startInspection = (inspectionId) => {
//     router.push(`/inspections/start-inspection?id=${inspectionId}`);
//   };

//   return (
//     <div className="flex flex-col gap-4">
//       <ScrollArea className="w-full overflow-y-auto whitespace-nowrap rounded-md border">
//         <div className="overflow-x-auto">
//           <Table className="table-auto w-full divide-y divide-gray-200 bg-white shadow-md">
//             <TableHeader>
//               <TableRow className="bg-[#F9F9FA] text-gray-600 text-sm leading-normal">
//                 {dataHead.map((item, index) => (
//                   <TableHead className="px-4" key={index}>
//                     {item.label}
//                   </TableHead>
//                 ))}
//                 {hasAction ? <TableHead></TableHead> : null}
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {dataRows.length === 0 ? (
//                 <TableRow>
//                   <TableCell
//                     colSpan={dataHead.length + 1}
//                     className="text-center py-24"
//                   >
//                     <div className="flex flex-col">
//                       <div className="flex justify-center text-center">
//                         {emptyStatusIcon}
//                       </div>
//                       <p className="text-xl font-bold mt-2">
//                         {emptyStatusTitle}
//                       </p>
//                       <p className="text-sm">{emptyStatusDescription}</p>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               ) : (
//                 currentDataRows.map((row, rowIndex) => (
//                   <TableRow
//                     key={rowIndex}
//                     className="cursor-pointer"
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handleViewDetails(row);
//                     }}
//                   >
//                     {dataHead.map((item, index) => (
//                       <TableCell
//                         key={index}
//                         className={`px-4 py-4 font-medium text-sm max-w-[400px] capitalize`}
//                       >
//                         {item.key === "name" ? (
//                           <div className="flex items-center gap-3">
//                             {/* <Image
//                               src={row[item.key].image}
//                               alt={row[item.key].name}
//                               width={48}
//                               height={48}
//                               className="w-10 h-10 rounded-full"
//                             /> */}
//                             <div className="flex flex-col max-w-[400px]">
//                               {/* <span
//                                 className="font-semibold truncate"
//                                 title={row[item.key].name}
//                               >
//                                 {row[item.key].name}
//                               </span> */}
//                               <span
//                                 className="text-sm text-gray-500 truncate"
//                                 title={row[item.key].email}
//                               >
//                                 {row[item.key].email}
//                               </span>
//                             </div>
//                           </div>
//                         ) : item.key === "facility" && isSingleFacility || item.key === "assignee"  ? (
//                           <div className="flex items-center gap-3">
//                             <span
//                                 className="text-sm"
//                                 title={row[item.key].name}
//                               >
//                                 {row[item.key].name}
//                               </span>
//                           </div>
//                         ) : (
//                           item.key === "status" ? (
//                             <span
//                               className={`rounded-full border border-solid px-2 py-1 text-xs ${getStatusClass(row[item.key])}`}
//                             >
//                               {row[item.key]}
//                             </span>
//                           ) : (
//                             <span className="text-sm truncate">
//                               {row[item.key]}
//                             </span>
//                           )
//                         )}
//                       </TableCell>
//                     ))}
//                     {hasAction ? (
//                       <TableCell className="flex justify-end px-4 py-4">
//                         <DropdownMenu>
//                           <DropdownMenuTrigger asChild>
//                             <Button
//                               variant="outline"
//                               className="flex items-center justify-center rounded-full p-2"
//                             >
//                               <MoreVertical className="h-4 w-4" />
//                             </Button>
//                           </DropdownMenuTrigger>
//                           <DropdownMenuContent className="w-48">
//                             <DropdownMenuLabel>Actions</DropdownMenuLabel>
//                             <DropdownMenuItem
//                               onClick={() => handleEdit(row)}
//                             >
//                               Edit
//                             </DropdownMenuItem>
//                             <DropdownMenuItem
//                               onClick={() => handleDelete(row.id)}
//                             >
//                               Delete
//                             </DropdownMenuItem>
//                           </DropdownMenuContent>
//                         </DropdownMenu>
//                       </TableCell>
//                     ) : null}
//                   </TableRow>
//                 ))
//               )}
//             </TableBody>
//           </Table>
//         </div>
//       </ScrollArea>

//       {hasPagination && totalPages > 1 && (
//         <Pagination className="flex justify-between items-center mt-4">
//           <PaginationPrevious onClick={goToPreviousPage} disabled={currentPage === 1}>
//             Previous
//           </PaginationPrevious>
//           <PaginationContent>
//             {pages.map((page) => (
//               <PaginationItem
//                 key={page}
//                 onClick={() => goToPage(page)}
//                 className={page === currentPage ? "active" : ""}
//               >
//                 {page}
//               </PaginationItem>
//             ))}
//           </PaginationContent>
//           <PaginationNext onClick={goToNextPage} disabled={currentPage === totalPages}>
//             Next
//           </PaginationNext>
//         </Pagination>
//       )}

//       <TableModal
//         open={modalOpen}
//         onOpenChange={setModalOpen}
//         data={selectedRow}
//         inputs={inputs}
//       />
//       <EditDataModal
//         open={editModalOpen}
//         onOpenChange={setEditModalOpen}
//         data={selectedRow}
//         onSubmit={onEditModalSubmit}
//         isSubmitting={isSubmittingEditModal}
//       />
//     </div>
//   );
// }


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
  userRole,
  isSingleFacility,
  hasPagination = true
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const itemsPerPage = 10;
  const router = useRouter(); // Initialize the router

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

  const handleEdit = (row) => {
    setSelectedRow(row);
    setEditModalOpen(true);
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
    router.push(`/inspections/start-inspection?id=${inspectionId}`);
};

  return (
    <div className="flex flex-col gap-4">
      <ScrollArea className="w-full overflow-y-auto whitespace-nowrap rounded-md border">
        <div className="overflow-x-auto">
          <Table className="table-auto w-full divide-y divide-gray-200 bg-white shadow-md">
            <TableHeader>
              <TableRow className="bg-[#F9F9FA] text-gray-600 text-sm leading-normal">
                {dataHead.map((item, index) => (
                  <TableHead className="px-4" key={index}>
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
                currentDataRows.map((row, rowIndex) => (
                  <TableRow
                    key={rowIndex}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDetails(row);
                    }}
                  >
                    {dataHead.map((item, index) => (
                      <TableCell
                        key={index}
                        className={`px-4 py-4 font-medium text-sm max-w-[400px] capitalize`}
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
                        ) : item.key === "facility" && isSingleFacility || item.key === "assignee"  ? (
                          <div className="flex items-center gap-3">
                            <span
                                className="text-sm"
                                title={row[item.key].name}
                              >
                                {row[item.key].name}
                              </span>
                          </div>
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
                                className="text-sm text-gray-500 truncate"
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
                                  )} px-4 py-2 rounded-lg border`
                                : ""
                            }`}
                          >
                            {row[item.key]}
                          </span>
                        )}
                      </TableCell>
                    ))}

                    {hasAction ? (
                      <TableCell>
                        {userRole == "inspector" ? (
                          <Button
                          className="bg-[#D22779]"
                            onClick={(e) => {
                              e.stopPropagation();
                              startInspection(row.id)
                            }}
                          >
                            Start Inspection
                          </Button>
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
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(row);
                                }}
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(row);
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
      />
      <EditDataModal
        row={selectedRow}
        fields={dataFields}
        setSelectedRow={setSelectedRow}
        isOpen={editModalOpen}
        setIsOpen={setEditModalOpen}
        onSubmit={handleUpdate}
        inputs={inputs}
      />
    </div>
  );
}
