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
import { toast } from "sonner";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchLocations } from "@/lib/fetchLocations";
import { createClient } from "@/lib/supabase/client";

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
  const supabase = createClient();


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
      setIsSubmitting(true);
      const organizationId = await fetchOrganizationId();
      const locationWithOrgId = { ...locationData, organizationId: organizationId };

      if (isEditMode && selectedLocation) {
        const { error } = await supabase
          .from("Location")
          .update(locationWithOrgId)
          .eq("id", selectedLocation.id);
        if (error) throw error;

        setLocations((prev) =>
          prev.map((loc) =>
            loc.id === selectedLocation.id ? { ...loc, ...locationWithOrgId } : loc
          )
        );
        toast.success("Record updated successfully.");
        setIsEditMode(false);
        setSelectedLocation(null);
      } else {
        const { data, error } = await supabase
          .from("Location")
          .insert(locationWithOrgId)
          .select()
          .single();

        if (error) throw error;

        setLocations((prev) => [...prev, data]);
        toast.success("Record added successfully.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("There was an error adding/updating the location");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (locationData) => {
    setSelectedLocation(locationData);
    setIsEditMode(true);
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;

    try {
      setIsSubmitting(true);

      const { error } = await supabase
        .from("Location")
        .update(updatedData)
        .eq("id", updatedData.id);

      if (error) {
        throw error;
      }

      // Update local state
      setLocations((prevLocations) =>
        prevLocations.map((location) =>
          location.id === updatedData.id ? { ...location, ...updatedData } : location
        )
      );

      toast.success("Record updated successfully.");
    } catch (error) {
      console.error("Error updating record:", error);
      toast.error("There was an error updating the record.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (row) => {
    const { error } = await supabase
      .from("Location")
      .delete()
      .eq("id", row.id);

    if (error) {
      let msg = error.message
      console.error("Detailed error:", error);
      toast.error(`${msg}`);
      return;
    }

    toast.success("Record deleted successfully.");
    setLocations((prev) => prev.filter((loc) => loc.id !== row.id));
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
