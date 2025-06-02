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
import { fetchIncidents } from "@/lib/fetchIncidents";
import { fetchAssignees } from "@/lib/fetchAssignees";
import convertTimestampToISO from "@/utils/formatTimeStamp";

const tableConfigs = {
  incidents: [
    { key: "serialNumber", label: "Incident ID" },
    { key: "reportee", label: "Reportee" },
    { key: "facility", label: "Facility" },
    { key: "reportedAt", label: "Date Reported" },
    { key: "status", label: "Status" },
    { key: "isReassigned", label: "Reassigned?" },
    { key: "reportedFrom", label: "Reported From"}
  ],
};

const tableModalConfigs = {
  incidentsFields: {
    id: "serialNumber",
    dataFields: [
      { label: "Email", key: "reportee" },
      // { label: "Date Reported", key: "reportedAt" },
      { label: "Status", key: "status" },
    ],
  },
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const { adminUserConfigs } = ActivityConfigs();
  const [selectedType, setSelectedType] = useState("");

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
  }, []);

  useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    const fetchedIncidents = await fetchIncidents();

    const updatedIncidents = await Promise.all(
      fetchedIncidents.map(async (incident) => ({
        ...incident,
        reportedAt: convertTimestampToISO(incident.reportedAt),
        reportee: await getHandlerName(incident.reportee),
      }))
    );
    setIncidents(updatedIncidents);
    setLoading(false);
  };

  fetchData();
}, []);


  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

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

  const filteredData = incidents
    .filter(
      (incident) =>
        incident.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.facility?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.reportee.toLowerCase().includes(searchTerm.toLowerCase()) ||
        // incident.reportedAt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.status.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((incident) => !selectedType || incident.status === selectedType);

  return (
    <section id="tour3-step8" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">Incidents</p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Manage reported incidents.
          </p>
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
            dataHead={tableConfigs.incidents}
            dataRows={filteredData}
            dataFields={tableModalConfigs.incidentsFields}
            inputs={adminUserConfigs}
            emptyStatusIcon=""
            emptyStatusTitle="You haven’t assigned incidents"
            emptyStatusDescription="All assigned incidents are found and managed here."
            isSingleFacility={true}
            isReportTable={true}
          />
        )}
      </div>
    </section>
  );
};

export default Page;
