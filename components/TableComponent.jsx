import { useState } from "react";
import Image from "next/image";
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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { FaBoxOpen } from "react-icons/fa6";
import EditDataModal from "./modal/EditDataModal";

export default function TableComponent({
  dataHead,
  dataRows,
  dataFields,
  handleDelete,
  handleUpdate,
  inputs,
  onSubmit,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const itemsPerPage = 10;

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

  return (
    <div className="flex flex-col gap-4">
      <ScrollArea className="w-full whitespace-nowrap rounded-md border">
        <div className="overflow-x-auto">
          <Table className="table-auto min-w-full divide-y divide-gray-200 bg-white shadow-md">
            <TableHeader>
              <TableRow className="bg-[#F9F9FA] text-gray-600 text-sm leading-normal">
                {/* <TableHead>S/N</TableHead> */}
                {dataHead.map((item, index) => (
                  <TableHead key={index}>{item.label}</TableHead>
                ))}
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
                        <FaBoxOpen className="h-24 w-24 text-rose-500" />
                      </div>
                      <p className="text-2xl font-bold">
                        You haven’t added users
                      </p>
                      <p>
                        All users you add will appear, and can be managed here.
                      </p>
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
                      handleEdit(row);
                    }}
                  >
                    {dataHead.map((item, index) => (
                      <TableCell
                        key={index}
                        className="font-medium text-wrap py-4"
                      >
                        {item.key === "name" ? (
                          <div className="flex items-center gap-3">
                            {/* Image */}
                            <Image
                              src={row[item.key].image} // Assuming the image URL is in the row[item.key].image
                              alt={row[item.key].name}
                              width={48}
                              height={48}
                              className="w-10 h-10 rounded-full"
                            />
                            <div className="flex flex-col">
                              {/* Name */}
                              <span className="font-semibold">
                                {row[item.key].name}
                              </span>
                              {/* Email */}
                              <span className="text-sm text-gray-500">
                                {row[item.key].email}
                              </span>
                            </div>
                          </div>
                        ) : (
                          row[item.key]
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {dataRows.length > 0 && (
        <Pagination>
          <PaginationContent className="w-full flex justify-between text-sm">
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className={"border"}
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
                className={"border"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <EditDataModal
        dialogBtnTitle="Edit Record"
        inputs={inputs}
        isOpen={editModalOpen}
        setIsOpen={setEditModalOpen}
        selectedRow={selectedRow}
        onSubmit={onSubmit}
        isSubmitting={false}
      />
    </div>
  );
}
