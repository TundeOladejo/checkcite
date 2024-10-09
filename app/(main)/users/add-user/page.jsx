"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { IoAdd } from "react-icons/io5";
import { FiArrowLeft } from "react-icons/fi";

const Page = () => {
  const router = useRouter();
  const [invites, setInvites] = useState([
    { email: "", role: "", facility: [] },
  ]);

  const facilityOptions = [
    { value: "facility1", label: "Facility 1" },
    { value: "facility2", label: "Facility 2" },
    { value: "facility3", label: "Facility 3" },
    { value: "facility4", label: "Facility 4" },
    { value: "facility5", label: "Facility 5" },
  ];

  const roleOptions = [
    { value: "admin", label: "Admin" },
    { value: "supervisor", label: "Supervisor" },
    { value: "inspector", label: "Inspector" },
    { value: "visitor", label: "Visitor" },
  ];

  // Function to handle input change
  const handleInputChange = (index, field, value) => {
    const updatedInvites = [...invites];
    updatedInvites[index][field] = value;
    setInvites(updatedInvites);
  };

  // Function to handle facility selection
  const handleFacilityChange = (index, selectedFacilities) => {
    const updatedInvites = [...invites];
    updatedInvites[index].facility = selectedFacilities;
    setInvites(updatedInvites);
  };

  // Function to add a new invite row (max 10 rows)
  const handleAddInvite = () => {
    if (invites.length < 10) {
      setInvites([...invites, { email: "", role: "", facility: [] }]);
    }
  };

  // Function to remove an invite row
  const handleRemoveInvite = (index) => {
    const updatedInvites = invites.filter((_, i) => i !== index);
    setInvites(updatedInvites);
  };

  // Function to format selected facilities
  const formatSelectedFacilities = (facilities) => {
    if (facilities.length <= 2) {
      return facilities.map(
        (facility) =>
          facilityOptions.find((opt) => opt.value === facility)?.label
      );
    }
    const firstTwo = facilities
      .slice(0, 2)
      .map(
        (facility) =>
          facilityOptions.find((opt) => opt.value === facility)?.label
      );
    const remainingCount = facilities.length - 2;
    return [...firstTwo, `+${remainingCount}`];
  };

  // Function to handle form submission
  const handleSubmit = () => {
    console.log("Invites: ", invites);
  };

  return (
    <section className="overflow-y-auto">
      <div className="flex flex-col gap-4 md:flex-row justify-between">
        <div className="border-b md:border-b-0 pb-5 min-w-0 flex gap-4 items-center justify-between">
          <div className="md:hidden">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
              <FiArrowLeft className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-col">
            <p className="text-xl font-semibold leading-6 text-gray-900">
              Add User
            </p>
            <p className="hidden md:flex mt-1 truncate text-md leading-5 text-gray-500">
              Send up to 10 invite links at once.
            </p>
          </div>
        </div>

        <div className="hidden md:flex gap-4 justify-between">
          <Button
            className="bg-[#D22779] max-w-[109px] md:w-full"
            size="xl"
            onClick={handleSubmit}
          >
            Submit
          </Button>
        </div>
      </div>

      <div className="mt-5">
        {invites.map((invite, index) => (
          <div
            key={index}
            className="flex-col md:flex-row gap-2 mb-4 border-b md:border-b-0 pb-8 md:pb-0"
          >
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-end">
              {/* Email Input */}
              <div className="w-full md:w-2/5 order-2 md:order-1">
                <label className="block text-sm font-medium text-gray-700">
                  Email <span className="text-[#D22779]">*</span>
                </label>
                <Input
                  type="email"
                  placeholder="Email"
                  value={invite.email}
                  onChange={(e) =>
                    handleInputChange(index, "email", e.target.value)
                  }
                  className="border p-2 rounded w-full text-sm"
                />
              </div>

              {/* Role Selection using Select */}
              <div className="w-full md:w-1/5 order-3 md:order-2">
                <label className="block text-sm font-medium text-gray-700">
                  Role <span className="text-[#D22779]">*</span>
                </label>
                <Select
                  value={invite.role}
                  onValueChange={(value) =>
                    handleInputChange(index, "role", value)
                  }
                >
                  <SelectTrigger className="border p-2 rounded w-full">
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Assign to Facility using Combobox */}
              <div className="w-full md:w-2/5 order-4 md:order-3">
                <label className="block text-sm font-medium text-gray-700">
                  Assign to Facility (optional)
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full h-12 justify-start text-sm"
                    >
                      {invite.facility.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {formatSelectedFacilities(invite.facility).map(
                            (facilityLabel, idx) => (
                              <span
                                key={idx}
                                className="border border-rose-500 px-2 py-1  rounded"
                              >
                                {facilityLabel}
                              </span>
                            )
                          )}
                        </div>
                      ) : (
                        "Select facility"
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Command>
                      <CommandInput placeholder="Search facilities..." />
                      <CommandList>
                        <CommandEmpty>No facilities found.</CommandEmpty>
                        <CommandGroup>
                          {facilityOptions.map((facility) => (
                            <CommandItem
                              key={facility.value}
                              onSelect={() => {
                                const selectedFacilities =
                                  invite.facility.includes(facility.value)
                                    ? invite.facility.filter(
                                        (f) => f !== facility.value
                                      )
                                    : [...invite.facility, facility.value];
                                handleFacilityChange(index, selectedFacilities);
                              }}
                              className={`${
                                invite.facility.includes(facility.value)
                                  ? "bg-[#E4E3E4] my-1 text-black"
                                  : "hover:bg-gray-100" // Optional: Add hover effect
                              }`}
                            >
                              {facility.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="w-full md:w-auto order-1 md:order-4 flex items-center justify-between">
                <p className="md:hidden font-bold">User {index + 1}</p>
                <Button
                  variant="ghost"
                  className="px-4 text-sm md:w-1/12 text-[#D22779]"
                  onClick={() => handleRemoveInvite(index)}
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ))}

        {invites.length < 10 && (
          <Button
            variant="outline"
            size="xl"
            className="mt-4 border-[#D22779] text-[#D22779]"
            onClick={handleAddInvite}
          >
            <span className="flex items-center">
              <IoAdd className="h-5 w-5" />{" "}
              {invites.length < 1 ? "Add New" : "Add Another"}
            </span>
          </Button>
        )}
      </div>

      <div className="flex md:hidden gap-4 justify-between mt-8">
        <Button
          className="bg-[#D22779] w-full"
          size="xl"
          onClick={handleSubmit}
        >
          Submit
        </Button>
      </div>
    </section>
  );
};

export default Page;
