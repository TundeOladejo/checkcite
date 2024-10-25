"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoFilterOutline } from "react-icons/io5";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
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
import ActivityConfigs from "@/components/input-configs/ActivityConfigs";

const tableConfigs = {
  issues: [
    { key: "id", label: "Issue ID" },
    { key: "facility", label: "Facility" },
    { key: "email", label: "Assignee" },
    { key: "dueDate", label: "Due Date" },
    { key: "status", label: "Status" },
  ],
};

const tableModalConfigs = {
  issuesFields: {
    title: "facility",
    id: "id",
    dataFields: [
      { label: "Email", key: "email" },
      { label: "Due Date", key: "dueDate" },
      { label: "Status", key: "status" },
    ],
  },
};

// Generate fake inspections data
const generateFakeIssues = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    id: faker.string.alphanumeric(5),
    facility: faker.helpers.arrayElement([
      "Facility 1",
      "Facility 2",
      "Facility 3",
      "Facility 4",
      "Facility 5",
    ]),
    email: faker.internet.email(),
    dueDate: faker.helpers.arrayElement(["11-10-2024"]), // Recent date
    status: faker.helpers.arrayElement([
      "pending",
      "ongoing",
      "completed",
      "past-due",
      "resolved",
    ]),
  }));
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const { adminUserConfigs } = ActivityConfigs();

  useEffect(() => {
    setTimeout(() => {
      setIssues(generateFakeIssues(16));
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    issues: issues.filter(
      (issue) =>
        issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.facility.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.name.name.toLowerCase().includes(searchTerm.toLowerCase()) || // Search in full name
        issue.email.toLowerCase().includes(searchTerm.toLowerCase()) || // Search in email
        issue.dueDate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.status.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Issues
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Create and manage issues.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <Button asChild variant="outline" size="xl">
              <Link href="/issues/manage-issues">
                <HiOutlineCog6Tooth className="h-6 w-6" />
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
            dataHead={tableConfigs.issues}
            dataRows={filteredData.issues}
            dataFields={tableModalConfigs.issuesFields}
            inputs={adminUserConfigs}
            emptyStatusIcon=""
            emptyStatusTitle="You haven’t created issues"
            emptyStatusDescription="All issues you create can be seen and managed here."
          />
        )}
      </div>
    </section>
  );
};

export default Page;
