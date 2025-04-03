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
import { fetchVehicles } from "@/lib/fetchVehicles";
import convertTimestampToISO from "@/utils/formatTimeStamp";
import { formatDate } from "date-fns";

const tableConfigs = {
  vehicles: [
    { key: "createdAt", label: "Date" },
    { key: "make", label: "Make" },
    { key: "model", label: "Model" },
    { key: "year", label: "Year" },
    { key: "gearBox", label: "Gear Box" },
    { key: "bodyType", label: "Body Type" },
    { key: "chasis", label: "Chasis" },
    { key: "condition", label: "Condition" },
  ],
};

const tableModalConfigs = {
  vehiclesFields: {
    title: "make",
    id: "id",
    dataFields: [
      { key: "model", label: "Model" },
      { key: "year", label: "Year" },
      { key: "bodyType", label: "Body Type" },
      { key: "condition", label: "Condition" },
      { key: "gearBox", label: "Gear Box" },
      { key: "engineHorsePower", label: "Engine Horse Power" },
      { key: "bodyColor", label: "Body Power" },
      { key: "mileage", label: "Mileage" },
      { key: "wheelBase", label: "Wheel Base" },
      { key: "chasis", label: "Chasis" },
      { key: "driveWheel", label: "Drive Wheel" },
      { key: "location", label: "Location" },
    ],
  },
};

const VehiclesPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [selectedType, setSelectedType] = useState("");

  const { addVehicleConfigs } = AddDataConfigs();
  const filterByOptions = [
    { value: "make", label: "Make" },
    { value: "model", label: "Model" },
    { value: "year", label: "Year" },
    { value: "gearBox", label: "GearBox" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const fetchedVehicles = await fetchVehicles();
      setVehicles(fetchedVehicles);
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  const handleTypeChange = (type) => setSelectedType(type);

  const filteredData = {
    vehicles: vehicles
      .filter(
        (vehicle) =>
          vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.year.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.gearBox.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter((vehicle) => !selectedType || vehicle.status === selectedType),
  };

  const handleAddVehicle = async (vehicleData) => {
    const organizationId = await fetchOrganizationId();

    // Get current date and format it as YYYY-MM-DD
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(today.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    // Add organizationId and createdAt to the vehicle data
    const vehicleWithOrgId = {
      ...vehicleData,
      organizationId,
      createdAt: formattedDate
    };

    try {
      setIsSubmitting(true);
      // Check if a vehicle with the same chassis already exists
      const querySnapshot = await getDocs(collection(db, "vehicles"));
      const chassisExists = querySnapshot.docs.some(
        (doc) => doc.data().chasis === vehicleData.chasis
      );

      if (chassisExists) {
        setIsSubmitting(false);
        toast.error("A vehicle with this chassis number already exists.");
        return;
      }

      // Add the new vehicle to Firestore
      const docRef = await addDoc(collection(db, "vehicles"), vehicleWithOrgId);

      // Create a new vehicle object with the docRef ID
      const newVehicle = {
        ...vehicleWithOrgId,
        id: docRef.id
      };

      // Update the local state to include the new vehicle
      setVehicles((prevVehicles) => [newVehicle, ...prevVehicles]);

      toast.success("Record added successfully.");
      setIsSubmitting(false);
    } catch (error) {
      console.error("Error adding vehicle:", error);
      toast.error("Failed to add vehicle. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;
    const vehicleRef = doc(db, "vehicles", updatedData.id);
    try {
      // Update the document with the data from updatedData
      await updateDoc(vehicleRef, updatedData);

      // Update the local state immediately after Firestore update
      setVehicles((prevVehicles) =>
        prevVehicles.map((vehicle) =>
          vehicle.id === updatedData.id
            ? { ...vehicle, ...updatedData }
            : vehicle
        )
      );
      toast.success("Record updated successfully.");
    } catch (error) {
      console.error("Error updating document:", error);
      toast.error("Failed to update vehicle. Please try again.");
    }
  };

  const handleDelete = async (row) => {
    const docRef = doc(db, "vehicles", row.id); // Get the document reference using the row ID
    try {
      // Delete the document from Firestore
      await deleteDoc(docRef);

      // Update the local state by removing the deleted vehicle
      setVehicles((prevVehicles) =>
        prevVehicles.filter((vehicle) => vehicle.id !== row.id)
      );
      toast.success("Record deleted successfully.");
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error("Failed to delete vehicle. Please try again.");
    }
  };

  return (
    <section id="tour1-step8" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Vehicles
          </p>
          <p className="mt-1 truncate text-sm leading-5 text-gray-500">
            Add and manage vehicles.
          </p>
        </div>

        <div>
          <div className="flex justify-between md:justify-end gap-4">
            <AddDataModal
              dialogBtnTitle="Add Vehicle"
              dialogTitle="Add a vehicle"
              inputs={addVehicleConfigs}
              onSubmit={handleAddVehicle}
              isSubmitting={isSubmitting}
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
            placeholder="Search vehicles by make, model, year, location"
            className="w-full text-sm rounded-lg bg-background pl-8 md:w-[200px] lg:w-[350px]"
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
                      : "Make"}
                  </span>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                Filter by <span className="text-[#D22779]">Make</span>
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
            dataHead={tableConfigs.vehicles}
            dataRows={filteredData.vehicles}
            dataFields={tableModalConfigs.vehiclesFields}
            inputs={addVehicleConfigs}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            hasAction={true}
            emptyStatusIcon={
              <Image src="/noFacility.svg" alt="Image" width={56} height={64} />
            }
            emptyStatusTitle={"You haven’t added vehicles"}
            emptyStatusDescription={
              "All vehicles you add can be seen and managed here."
            }
          />
        )}
      </div>
    </section>
  );
};

export default VehiclesPage;
