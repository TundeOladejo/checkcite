"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoAdd, IoFilterOutline } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { faker } from "@faker-js/faker";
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
import { adminUserConfigs } from "@/components/input-configs/ActivityConfigs";
import AddDataModal from "@/components/modal/AddDataModal";
import { addFacilityConfigs } from "@/components/input-configs/AddDataConfigs";

const tableConfigs = {
  facilities: [
    { key: "facility", label: "Facility Name" },
    { key: "type", label: "Type" },
    { key: "location", label: "Location" },
    { key: "status", label: "Status" },
  ],
};

// Generate fake facilities data
const generateFakeFacilities = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    facility: faker.lorem.word(),
    type: faker.helpers.arrayElement([
      "Branch",
      "POS",
      "Charge Station",
      "Swap Station",
    ]),
    location: faker.location.state(),
    status: faker.helpers.arrayElement(["Active", "Inactive", "Maintenance"]),
  }));
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    setTimeout(() => {
      setFacilities(generateFakeFacilities(7));
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    facilities: facilities.filter(
      (facility) =>
        facility.facility.toLowerCase().includes(searchTerm.toLowerCase()) ||
        facility.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        facility.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        facility.status.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  return (
    <section className="grid gap-6">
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
          <AddDataModal dialogBtnTitle="Add Facility" dialogTitle="Add a location" inputs={addFacilityConfigs} />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search facilities by name, type, status"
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
                  Filter by:
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked>
                Active
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Draft</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Archived</DropdownMenuCheckboxItem>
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
            inputs={adminUserConfigs}
          />
        )}
      </div>
    </section>
  );
};

export default Page;
