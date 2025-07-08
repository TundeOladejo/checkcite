"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoAdd, IoFilterOutline } from "react-icons/io5";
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
import { fetchInspections } from "@/lib/fetchInspections";
import { doc } from "firebase/firestore";
import { toast } from "sonner";
import { useNextStep } from "nextstepjs";
import { createClient } from "@/lib/supabase/client";

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [selectedType, setSelectedType] = useState(""); // State for selected type
  const { adminUserConfigs } = ActivityConfigs();
  const {
    startNextStep,
    closeNextStep,
    currentTour,
    currentStep,
    setCurrentStep,
    isNextStepVisible,
  } = useNextStep();
  const [isTourCompleted, setIsTourCompleted] = useState(false);
  const [userId, setUserId] = useState("");

  const supabase = createClient();

  const filterByOptions = [
    { value: "pending", label: "Pending" },
    { value: "upcoming", label: "Upcoming" },
    { value: "ongoing", label: "Ongoing" },
    { value: "past-due", label: "Past Due" },
    { value: "flagged", label: "Flagged" },
    { value: "completed", label: "Completed" },
  ];

  const fetchSupabaseInspectionsData = async () => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");
    setUserRole(role);
    setUserEmail(email);

    try {
      let inspectionsList = await fetchInspections();

      // Filter inspections if the user is an inspector
      if (role === "inspector") {
        inspectionsList = inspectionsList.filter(
          (inspection) => inspection.assignee?.name === email
        );
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const updatedInspections = inspectionsList.map((inspection) => {
        const schedule = new Date(inspection.schedule);
        schedule.setHours(0, 0, 0, 0);

        let newStatus = inspection.status;

        if (
          schedule < today &&
          inspection.status !== "completed" &&
          inspection.status !== "flagged"
        ) {
          newStatus = "past-due";
        } else if (
          schedule.getTime() === today.getTime() &&
          inspection.status !== "completed" &&
          inspection.status !== "flagged"
        ) {
          newStatus = "ongoing";
        }

        return { ...inspection, status: newStatus };
      });

      setInspections(updatedInspections);

      // Sync with Supabase only if status changed
      await Promise.all(
        updatedInspections.map(async (inspection) => {
          const originalInspection = inspectionsList.find(
            (i) => i.id === inspection.id
          );

          if (
            originalInspection &&
            inspection.status !== originalInspection.status
          ) {
            const { error } = await supabase
              .from("Inspection")
              .update({ status: inspection.status })
              .eq("id", inspection.id);

            if (error) {
              console.error(
                `Failed to update inspection ${inspection.id}:`,
                error.message
              );
            }
          }
        })
      );
    } catch (error) {
      console.error("Error fetching inspections:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupabaseInspectionsData();
  }, []);

  useEffect(() => {
    const initializeTour = async () => {
      try {
        const data = localStorage.getItem("userData");
        const userData = JSON.parse(data);
        const dataId = userData.userId;
        setUserId(dataId);

        if (!dataId) {
          console.warn("User ID not found in localStorage");
          return;
        }

        const userDocRef = doc(db, "tour-guide", dataId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists() && userDoc.data().tourCompleted) {
          setIsTourCompleted(true);
        } else {
          startNextStep("inspector");
        }
      } catch (error) {
        console.error("Error initializing tour:", error);
      }
    };

    initializeTour();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type); // Update type filter

  const handleDelete = async (row) => {
    try {
      const { error } = await supabase
        .from("Inspection")
        .delete()
        .eq("id", row.id);

      if (error) {
        throw error;
      }

      // Update local state to remove deleted inspection
      setInspections((prevInspections) =>
        prevInspections.filter((inspection) => inspection.id !== row.id)
      );

      toast.success("Record deleted successfully.");
    } catch (error) {
      console.error("Error deleting inspection:", error.message);
      toast.error("Failed to delete inspection. Please try again.");
    }
  };

  const tableConfigs = {
    inspections: [
      { key: "serialNumber", label: "Inspection ID" },
      { key: "category", label: "Type" },
      ...(userRole == "inspector"
        ? [{ key: "facility", label: "Facility" }]
        : []),
      ...(userRole !== "inspector"
        ? [{ key: "assignee", label: "Assignee" }]
        : []),
      { key: "schedule", label: "Due Date" },
      ...(userRole !== "vendor" ? [{ key: "status", label: "Status" }] : []),
    ],
  };

  const tableModalConfigs = {
    inspectionsFields: {
      title: "name.name",
      id: "serialNumber",
      dataFields: [
        { label: "Type", key: "category" },
        ...(userRole == "inspector"
          ? [{ key: "facility", label: "Facility" }]
          : []),
        ...(userRole !== "inspector"
          ? [{ key: "assignee", label: "Assignee" }]
          : []),
        ...(userRole !== "vendor" ? [{ label: "Status", key: "status" }] : []),
        { label: "Due Date", key: "schedule" },
      ],
    },
  };

  const filteredData = {
    inspections: inspections
      .filter(
        (inspection) =>
          inspection.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inspection.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inspection.name?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          inspection.assignee?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          inspection.facility?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          inspection.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inspection.schedule?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter(
        (inspection) => !selectedType || inspection.status === selectedType
      ),
  };

  const sortedFilteredData = {
    inspections: [...filteredData.inspections].sort((a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA; // descending: newest first
    }),
  };

  useEffect(() => {
    console.log("Filtered inspections count:", filteredData.inspections);
  }, [filteredData.inspections]);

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
            {userRole !== "inspector" && (
              <Button asChild className="bg-[#D22779]" size="xl">
                <Link href="/inspections/create-inspection">
                  <IoAdd className="h-5 w-5" /> Create Inspection
                </Link>
              </Button>
            )}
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

      <div
        id="tour2-step3"
        className="grid h-full w-full grid-cols-1 mt-4 overflow-auto"
      >
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.inspections}
            dataRows={sortedFilteredData.inspections}
            dataFields={tableModalConfigs.inspectionsFields}
            inputs={adminUserConfigs}
            handleDelete={handleDelete}
            userRole={userRole}
            hasAction={userRole}
            emptyStatusIcon=""
            emptyStatusTitle="You haven’t created inspections"
            emptyStatusDescription="All inspections you create can be seen and managed here."
            isSingleFacility={true}
            isInspectionTable={true}
          />
        )}
      </div>
    </section>
  );
};

export default Page;
