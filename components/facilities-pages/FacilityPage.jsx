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
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchFacilities } from "@/lib/fetchFacilities";
import { fetchFacilityTypes } from "@/lib/fetchFacilityTypes";

const tableConfigs = {
  facilities: [
    { key: "facilityName", label: "Facility Name" },
    { key: "type", label: "Type" },
    { key: "locationName", label: "Location" },
    { key: "status", label: "Status" },
  ],
};

const tableModalConfigs = {
  facilitiesFields: {
    title: "facilityName",
    id: "id",
    dataFields: [
      { label: "Type", key: "type" },
      { label: "Location", key: "locationName" },
      { label: "Status", key: "status" },
    ],
  },
};

const FacilityPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [facilities, setFacilities] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [hasFacilityType, setHasFacilityType] = useState(null)

  const { addFacilityConfigs } = AddDataConfigs();
  const filterByOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "maintenance", label: "Maintenance" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fetchedFacilities = await fetchFacilities();
      const renamedFacilities = fetchedFacilities.map(({ location, ...rest }) => ({
  ...rest,
  locationName: location
}));
      setFacilities(renamedFacilities);
      setLoading(false);
    };

    const fetchTypeData = async () => {
      setLoading(true);
      const fetchedFacilityType = await fetchFacilityTypes();
      if(fetchedFacilityType.length > 0) {
        setHasFacilityType(true)
      }else {
        setHasFacilityType(false)
      }
      setLoading(false);
    };

    fetchData();
    fetchTypeData();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

  const filteredData = {
    facilities: facilities
      .filter(
        (facility) =>
          facility.facilityName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          facility.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          facility.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          facility.status.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter((facility) => !selectedType || facility.status === selectedType),
  };

  const handleAddFacility = async (facilityData) => {
    const organizationId = await fetchOrganizationId();
    const facilityWithOrgId = { ...facilityData, organizationId };

    try {
      // Add the new facility to Firestore
      const docRef = await addDoc(collection(db, "facilities"), facilityWithOrgId);

      // Create a new facility object with the docRef ID
      const newFacility = { ...facilityWithOrgId, id: docRef.id };

      // Update the local state to include the new facility
      setFacilities((prevFacilities) => [newFacility, ...prevFacilities]);

      toast.success("Record added successfully.");
    } catch (error) {
      console.error("Error adding facility:", error);
      toast.error("Failed to add facility. Please try again.");
    }
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;
    const facilityRef = doc(db, "facilities", updatedData.id);
    try {
      // Update the document with the data from updatedData
      await updateDoc(facilityRef, updatedData);

      // Update the local state immediately after Firestore update
      setFacilities((prevFacilities) =>
        prevFacilities.map((facility) =>
          facility.id === updatedData.id ? { ...facility, ...updatedData } : facility
        )
      );
      toast.success("Record updated successfully.");
    } catch (error) {
      console.error("Error updating document:", error);
      toast.error("Failed to update facility. Please try again.");
    }
  };


  const handleDelete = async (row) => {
    const docRef = doc(db, "facilities", row.id); // Get the document reference using the row ID
    try {
      // Delete the document from Firestore
      await deleteDoc(docRef);

      // Update the local state by removing the deleted facility
      setFacilities((prevFacilities) =>
        prevFacilities.filter((facility) => facility.id !== row.id)
      );
      toast.success("Record deleted successfully.");
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error("Failed to delete facility. Please try again.");
    }
  };


  return (
    <section id="tour1-step8" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Facilities
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Add and manage facility across different locations.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
          <AddDataModal
              dialogBtnTitle="Add Facility"
              dialogTitle="Add a facility"
              inputs={addFacilityConfigs}
              onSubmit={handleAddFacility}
              triggerId={"tour1-step8"}
              isBtnDisabled={!hasFacilityType ? true : false}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search facilities by name, type, location, status"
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
            dataHead={tableConfigs.facilities}
            dataRows={filteredData.facilities}
            dataFields={tableModalConfigs.facilitiesFields}
            inputs={addFacilityConfigs}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            hasAction={true}
            emptyStatusIcon={
              <Image src="/noFacility.svg" alt="Image" width={56} height={64} />
            }
            emptyStatusTitle={hasFacilityType ? "You haven’t added facilities" : "You are yet to add a facility type. "}
            emptyStatusDescription={hasFacilityType ? "All facilities you add can be seen and managed here." : "Head over to FACILITY TYPE tab to add a new record"}
          />
        )}
      </div>
    </section>
  );
};

export default FacilityPage;
