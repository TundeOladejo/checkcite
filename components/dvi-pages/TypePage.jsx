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
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchDviTypes } from "@/lib/fetchDviTypes";
import { fetchFacilities } from "@/lib/fetchFacilities";

const tableConfigs = {
  dviTypes: [{ key: "typeName", label: "Name" }],
};

const tableModalConfigs = {
  dviTypesFields: {
    title: "typeName",
    id: "id",
    dataFields: [{ label: "Type", key: "typeName" }],
  },
};

const TypePage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [dviTypes, setDviTypes] = useState([]);
  const [selectedType, setSelectedType] = useState("");

  const { addDviTypeConfigs } = AddDataConfigs();
  const filterByOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "maintenance", label: "Maintenance" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fetchedDviTypes = await fetchDviTypes();
      setDviTypes(fetchedDviTypes);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

  const filteredData = {
    dviTypes: dviTypes
      .filter((facility) =>
        facility.typeName.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter((facility) => !selectedType || facility.status === selectedType),
  };

  const handleAddFacilityType = async (facilityTypeData) => {
    const value = facilityTypeData.typeName.toLowerCase().replace(/\s+/g, "-");
    const organizationId = await fetchOrganizationId();
    const facilityWithOrgId = { ...facilityTypeData, organizationId, value };

    try {
      // Add the new facility to Firestore
      const docRef = await addDoc(
        collection(db, "dviTypes"),
        facilityWithOrgId
      );

      // Create a new facility object with the docRef ID
      const newFacility = { ...facilityWithOrgId, id: docRef.id };

      // Update the local state to include the new facility
      setDviTypes((prevdviTypes) => [newFacility, ...prevdviTypes]);

      toast.success("Record added successfully.");
    } catch (error) {
      console.error("Error adding facility:", error);
      toast.error("Failed to add facility. Please try again.");
    }
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;

    // If typeName is being updated, regenerate the value field
    if (updatedData.typeName) {
      updatedData.value = updatedData.typeName.toLowerCase().replace(/\s+/g, '-');
    }

    const facilityTypeRef = doc(db, "dviTypes", updatedData.id);
    try {
      // Update the document with the data from updatedData
      await updateDoc(facilityTypeRef, updatedData);

      // Update the local state immediately after Firestore update
      setDviTypes((prevdviTypes) =>
        prevdviTypes.map((type) =>
          type.id === updatedData.id ? { ...type, ...updatedData } : type
        )
      );
      toast.success("Record updated successfully.");
    } catch (error) {
      console.error("Error updating document:", error);
      toast.error("Failed to update DVI type. Please try again.");
    }
  };

  const handleDelete = async (row) => {
    const typeName = row.value;
    const typeId = row.id;

    try {
      const querySnapshot = await fetchFacilities();
      const isTypeInUse = querySnapshot.some((doc) => doc.type === typeName);

      if (isTypeInUse) {
        toast.error("Cannot delete type. It is in use.");
        return;
      }

      // Proceed with deletion if not in use
      const docRef = doc(db, "dviTypes", typeId);
      await deleteDoc(docRef);

      setDviTypes((prevdviTypes) =>
        prevdviTypes.filter((type) => type.id !== typeId)  // Changed from row.id to typeId
      );
      toast.success("Type deleted successfully.");
    } catch (error) {
      console.error("Error deleting type:", error);
      toast.error("Failed to delete type. Please try again.");
    }
  };

  return (
    <section id="tour1-step8" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            DVI Types
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Add and manage DVI types.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <AddDataModal
              dialogBtnTitle="Add Type"
              dialogTitle="Add a DVI type"
              inputs={addDviTypeConfigs}
              onSubmit={handleAddFacilityType}
              triggerId={""}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search dvi types by name, type, location, status"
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
            dataHead={tableConfigs.dviTypes}
            dataRows={filteredData.dviTypes}
            dataFields={tableModalConfigs.dviTypesFields}
            inputs={addDviTypeConfigs}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            hasAction={true}
            emptyStatusIcon={
              <Image src="/noFacility.svg" alt="Image" width={56} height={64} />
            }
            emptyStatusTitle="You haven’t added DVI type"
            emptyStatusDescription="All dvi types you add can be seen and managed here."
          />
        )}
      </div>
    </section>
  );
};

export default TypePage;
