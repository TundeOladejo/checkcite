"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { IoFilterOutline } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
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
import AddDataModal from "@/components/modal/AddDataModal";
import AddDataConfigs from "@/components/input-configs/AddDataConfigs";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchFacilityTypes } from "@/lib/fetchFacilityTypes";
import { createClient } from "@/lib/supabase/client";

const tableConfigs = {
  facilityTypes: [
    { key: "typeName", label: "Name" },
  ],
};

const tableModalConfigs = {
  facilityTypesFields: {
    title: "typeName",
    id: "id",
    dataFields: [
      { label: "Type", key: "typeName" },
    ],
  },
};

const FacilityTypePage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [facilityTypes, setFacilityType] = useState([]);
  const [selectedType, setSelectedType] = useState("");

  const supabase = createClient();

  const { addFacilityTypeConfigs } = AddDataConfigs();
  const filterByOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "maintenance", label: "Maintenance" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fetchedFacilityTypes = await fetchFacilityTypes();
      setFacilityType(fetchedFacilityTypes);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

  const filteredData = {
    facilityTypes: facilityTypes
      .filter(
        (facility) =>
          facility.typeName
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      )
      .filter((facility) => !selectedType || facility.status === selectedType),
  };

  const handleAddFacilityType = async (facilityTypeData) => {
    const value = facilityTypeData.typeName.toLowerCase().replace(/\s+/g, "-");
    const organizationId = await fetchOrganizationId();
    const newFacility = {
      ...facilityTypeData,
      organizationId,
      value,
    };

    const { data, error } = await supabase
      .from("FacilityType")
      .insert([newFacility])
      .select();

    if (error) {
      toast.error("Failed to add facility. Please try again.");
      console.error(error);
    } else {
      setFacilityType((prev) => [data[0], ...prev]);
      toast.success("Record added successfully.");
    }
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;

    if (updatedData.typeName) {
      updatedData.value = updatedData.typeName.toLowerCase().replace(/\s+/g, "-");
    }

    const { data, error } = await supabase
      .from("FacilityType")
      .update(updatedData)
      .eq("id", updatedData.id)
      .select();

    if (error) {
      toast.error("Failed to update facility. Please try again.");
      console.error(error);
    } else {
      setFacilityType((prev) =>
        prev.map((facility) =>
          facility.id === updatedData.id ? { ...facility, ...updatedData } : facility
        )
      );
      toast.success("Record updated successfully.");
    }
  };


  const handleDelete = async (row) => {
    const { error } = await supabase
      .from("FacilityType")
      .delete()
      .eq("id", row.id);

    if (error) {
      toast.error("Failed to delete facility. Please try again.");
      console.error(error);
    } else {
      setFacilityType((prev) =>
        prev.filter((facility) => facility.id !== row.id)
      );
      toast.success("Record deleted successfully.");
    }
  };


  return (
    <section id="tour1-step8" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Facility Types
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Add and manage facility types.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <AddDataModal
              dialogBtnTitle="Add Facility Type"
              dialogTitle="Add a facility type"
              inputs={addFacilityTypeConfigs}
              onSubmit={handleAddFacilityType}
              triggerId={"tour1-step8"}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search facilityTypes by name, type, location, status"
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
            dataHead={tableConfigs.facilityTypes}
            dataRows={filteredData.facilityTypes}
            dataFields={tableModalConfigs.facilityTypesFields}
            inputs={addFacilityTypeConfigs}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            hasAction={true}
            emptyStatusIcon={
              <Image src="/noFacility.svg" alt="Image" width={56} height={64} />
            }
            emptyStatusTitle="You haven’t added facility type"
            emptyStatusDescription="All facility types you add can be seen and managed here."
          />
        )}
      </div>
    </section>
  );
};

export default FacilityTypePage;
