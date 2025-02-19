"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { IoFilterOutline } from "react-icons/io5";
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
import AddDataModal from "@/components/modal/AddDataModal";
import AddDataConfigs from "@/components/input-configs/AddDataConfigs";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchLocations } from "@/lib/fetchLocations";

const tableConfigs = {
  locations: [
    { key: "address", label: "Address" },
    { key: "state", label: "State" },
  ],
};

const tableModalConfigs = {
  locationsFields: {
    title: "address",
    id: "id",
    dataFields: [
      { label: "State", key: "state" },
    ],
  },
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null); // For editing
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedType, setSelectedType] = useState("");


  const { addLocationConfigs } = AddDataConfigs();

  const filterByOptions = [
    // { value: "address", label: "Address" },
    // { value: "state", label: "State" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fetchedLocations = await fetchLocations();
      setLocations(fetchedLocations);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

  const filteredData = {
    locations: locations.filter(
      (location) =>
        location.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        location.state.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((location) => !selectedType || location.state === selectedType),
  };

  const handleAddLocation = async (locationData) => {
    try {
      setIsSubmitting(true); // Set submitting state to true
      const organizationId = await fetchOrganizationId(); // Fetch the organizationId
      const locationWithOrgId = { ...locationData, organizationId }; // Include organizationId in location data

      if (isEditMode && selectedLocation) {
        // Edit existing location
        const docRef = doc(db, "locations", selectedLocation.id); // Use selectedLocation.id
        await updateDoc(docRef, locationWithOrgId);
        setIsEditMode(false);
        setSelectedLocation(null);
        toast.success("Record updated successfully.");
      } else {
        // Add new location with organizationId
        const docRef = await addDoc(collection(db, "locations"), locationWithOrgId);
        const newLocation = { id: docRef.id, ...locationWithOrgId }; // Adding the new ID from Firestore

        // Update local state with the new location
        setLocations((prevLocations) => [...prevLocations, newLocation]);
        toast.success("Record added successfully.");
      }
    } catch (error) {
      console.error("Error adding/updating location:", error);
      toast.error("There was an error adding/updating the location");
    } finally {
      setIsSubmitting(false); // Reset submitting state
    }
  };

  const handleEdit = (locationData) => {
    setSelectedLocation(locationData);
    setIsEditMode(true);
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;

    const locationRef = doc(db, 'locations', updatedData.id);
    try {
      setIsSubmitting(true);
      // Update the document in Firestore
      await updateDoc(locationRef, updatedData);

      // Update the local state immediately
      setLocations((prevLocations) =>
        prevLocations.map((location) =>
          location.id === updatedData.id ? { ...location, ...updatedData } : location
        )
      );
      toast.success("Record updated successfully.");
    } catch (error) {
      console.error("Error updating document:", error);
      toast.error("There was an error updating the record.");
    } finally {
      setIsSubmitting(false); // Reset submitting state
    }
  };

  const handleDelete = async (row) => {
    const docRef = doc(db, "locations", row.id); // Get the document reference using the row ID
    await deleteDoc(docRef); // Delete the document from Firestore
    toast.success("Record deleted successfully.");

    // Instead of fetching the data again, remove the deleted location from the state
    setLocations((prevLocations) => prevLocations.filter((location) => location.id !== row.id));
  };

  return (
    <section id="tour1-step6" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Locations
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Add and manage facility locations.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <AddDataModal
              dialogBtnTitle={isEditMode ? "Edit Location" : "Add Location"}
              dialogTitle={isEditMode ? "Edit Location" : "Add a Location"}
              inputs={addLocationConfigs}
              onSubmit={handleAddLocation}
              prepopulatedData={selectedLocation} // Prepopulate modal with selected data
              isSubmitting={isSubmitting} // Pass submitting state to the modal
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
            placeholder="Search by address or state"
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
            dataHead={tableConfigs.locations}
            dataRows={filteredData.locations}
            inputs={addLocationConfigs}
            dataFields={tableModalConfigs.locationsFields}
            handleDelete={handleDelete}
            handleUpdate={handleUpdate}
            onEditModalSubmit={handleEdit}
            hasAction={true}
            emptyStatusIcon={
              <Image
                src="/location_empty.svg"
                alt="Image"
                width={56}
                height={64}
              />
            }
            emptyStatusTitle="You haven’t added locations"
            emptyStatusDescription="Locations you add can be seen and managed here."
            isSubmittingEditModal={isSubmitting} // Use isSubmitting for loading state in the table
          />
        )}
      </div>
    </section>
  );
};

export default Page;
