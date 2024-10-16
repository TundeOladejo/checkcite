"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoAdd, IoFilterOutline } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { faker } from "@faker-js/faker";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import { adminUserConfigs } from "@/components/input-configs/ActivityConfigs";

const tableConfigs = {
  inspections: [
    { key: "id", label: "Inspection ID" },
    { key: "type", label: "Type" },
    { key: "name", label: "Assignee" },
    { key: "status", label: "Status" },
  ],
};

const tableModalConfigs = {
  inspectionsFields: {
    title: "name.name",
    id: "id",
    dataFields: [
      { label: "Type", key: "type" },
      { label: "Status", key: "status" },
    ],
  },
};

// Generate fake inspections data
const generateFakeInspections = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    id: faker.string.alphanumeric(5),
    type: faker.helpers.arrayElement([
      "Buildings and Surroundings",
      "personnel and ambiance",
      "Health, safety  and environment Station",
      "Full audit",
      "General",
    ]),
    name: {
      image: faker.image.avatar(), // Generates a random avatar image URL
      name: faker.name.fullName(), // Full name
      email: faker.internet.email(), // Email address
    },
    status: faker.helpers.arrayElement([
      "queued",
      "ongoing",
      "upcoming",
      "completed",
      "past-due",
    ]),
  }));
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState([]);

  useEffect(() => {
    setTimeout(() => {
      setInspections(generateFakeInspections(16));
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    inspections: inspections.filter(
      (inspection) =>
        inspection.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.name.name.toLowerCase().includes(searchTerm.toLowerCase()) || // Search in full name
        inspection.name.email
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) || // Search in email
        inspection.status.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Inspections
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Create checklists and manage inspections for facilities
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <Button asChild className="bg-[#D22779]" size="xl">
              <Link href="/inspections/create-inspection">
                <IoAdd className="h-5 w-5" /> Create Inspection
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by ID, facility, type, status"
            className="w-full text-sm rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
            onChange={handleSearchChange}
          />
        </div>

        <div className="flex gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="xl">
                <IoFilterOutline className="h-6 w-6 md:hidden" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap text-sm font-bold ">
                  Filter by:
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked>
                Active
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Draft</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Archived</DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 mt-4 overflow-auto">
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.inspections}
            dataRows={filteredData.inspections}
            dataFields={tableModalConfigs.inspectionsFields}
            inputs={adminUserConfigs}
            emptyStatusIcon=""
            emptyStatusTitle="You haven’t created inspections"
            emptyStatusDescription="All inspections you create can be seen and managed here."
          />
        )}
      </div>
    </section>
  );
};

export default Page;
