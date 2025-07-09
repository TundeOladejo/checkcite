"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoFilterOutline } from "react-icons/io5";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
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
import { db } from "@/lib/firebase";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import convertTimestampToISO from "@/utils/formatTimeStamp";
import { fetchAssignees } from "@/lib/fetchAssignees";
import { createClient } from "@/lib/supabase/client";

const tableConfigs = {
  issues: [
    { key: "serialNumber", label: "Issue ID" },
    { key: "facility", label: "Facility" },
    { key: "issueHandler", label: "Assignee" },
    { key: "dueDate", label: "Due Date" },
    { key: "category", label: "Category" },
    { key: "status", label: "Status" },
    { key: "isReassigned", label: "Reassigned?" },
  ],
};

const tableModalConfigs = {
  issuesFields: {
    id: "serialNumber",
    dataFields: [
      { label: "Email", key: "assignees" },
      { label: "Due Date", key: "dueDate" },
      { label: "Assignee", key: "issueHandler" },
      { label: "Status", key: "status" },
    ],
  },
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const { adminUserConfigs } = ActivityConfigs();
  const [selectedType, setSelectedType] = useState("");

  const supabase = createClient();

  const filterByOptions = [
    { value: "pending", label: "Pending" },
    { value: "ongoing", label: "Ongoing" },
    { value: "past-due", label: "Past Due" },
    { value: "completed", label: "Completed" },
    { value: "resolved", label: "Resolved" },
  ];

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");
    setUserRole(role);
    setUserEmail(email);

    const fetchIssuesData = async () => {
      const orgId = await fetchOrganizationId();

      try {
        const { data, error } = await supabase
        .from("Issue")
        .select("*")
        .eq("organizationId", orgId)
        .order("serialNumber", { ascending: false });

      if (error) {
        console.error("Error fetching issues:", error);
        return;
      }

      const issuesList = await Promise.all(
        data.map(async (issue) => ({
          ...issue,
          dueDate: convertTimestampToISO(issue.dueDate) || "N/A",
          issueHandler: await getHandlerName(issue.issueHandler),
        }))
      );

      setIssues(issuesList);

      } catch (error) {
        console.error("Error fetching issues:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchIssuesData();
  }, []);

  const getHandlerName = async (handlerId) => {
    // Check if handlerId is null or undefined
    if (!handlerId) {
      console.warn("handlerId is null or undefined");
      return handlerId;
    }

    // If handlerId includes '@', return it as is
    if (handlerId.includes('@')) {
      return handlerId;
    }

    const fetchedData = await fetchAssignees();
    const handlers = fetchedData.map((doc) => ({
          id: doc.id,
          name: doc.name || doc.email,
        }));
    const handler = handlers.find((h) => h.id === handlerId);
    return handler ? handler.name : handlerId;
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

  const handleReassignIssue = (updatedIssue) => {

    setIssues((prevIssues) =>
      prevIssues.map((issue) =>
        issue.id === updatedIssue.id ? { ...issue, ...updatedIssue } : issue
      )
    );
  };


  const filteredData = issues
    .filter(
      (issue) =>
        issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.facility?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.issueHandler.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.dueDate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.status.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((issue) => !selectedType || issue.status === selectedType);

  return (
    <section id="tour3-step6" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">Issues</p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Create and manage issues.
          </p>
        </div>

        <div>
          {userRole === "admin" ? <div className="flex justify-between md:justify-end gap-4">
            <Button id="tour1-step10" asChild variant="outline" size="xl">
              <Link href="/issues/manage-issues">
                <HiOutlineCog6Tooth className="h-6 w-6" /> Manage Issues
              </Link>
            </Button>
          </div> : null}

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
                  Filter by{" "}
                  <span className="text-[#D22779]">
                    {selectedType
                      ? filterByOptions.find(
                          (opt) => opt.value === selectedType
                        ).label
                      : "Status"}
                  </span>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                Filter by <span className="text-[#D22779]">Status</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                onClick={() => handleTypeChange("")}
                checked={!selectedType}
              >
                All
              </DropdownMenuCheckboxItem>
              {filterByOptions.map((option, index) => (
                <DropdownMenuCheckboxItem
                  key={index}
                  onClick={() => handleTypeChange(option.value)}
                  checked={selectedType === option.value}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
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
            dataRows={filteredData}
            dataFields={tableModalConfigs.issuesFields}
            inputs={adminUserConfigs}
            emptyStatusIcon=""
            emptyStatusTitle="You haven’t assigned issues"
            emptyStatusDescription="All assigned issues are found and managed here."
            isSingleFacility={true}
            isIssueTable={true}
            isAssigneeObject={false}
            onReassign={handleReassignIssue}
          />
        )}
      </div>
    </section>
  );
};

export default Page;
