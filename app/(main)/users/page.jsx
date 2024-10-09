"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoAdd, IoFilterOutline } from "react-icons/io5";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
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

const tableConfigs = {
  users: [
    { key: "name", label: "Name" },
    { key: "role", label: "Role" },
    { key: "facility", label: "Facility" },
  ],
};

// Generate fake user data
const generateFakeUsers = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    name: {
      image: faker.image.avatar(), // Generates a random avatar image URL
      name: faker.name.fullName(), // Full name
      email: faker.internet.email(), // Email address
    },
    role: faker.helpers.arrayElement(["Admin", "Supervisor", "Inspector"]),
    facility: faker.company.name(),
  }));
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    setTimeout(() => {
      setUsers(generateFakeUsers(37));
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    users: users.filter(
      (user) =>
        user.name.name.toLowerCase().includes(searchTerm.toLowerCase()) || // Search in full name
        user.name.email.toLowerCase().includes(searchTerm.toLowerCase()) || // Search in email
        user.role.toLowerCase().includes(searchTerm.toLowerCase()) || // Search in role
        user.facility.toLowerCase().includes(searchTerm.toLowerCase()) // Search in facility
    ),
  };

  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">Users</p>
          <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
            Add and manage user profiles, roles, and permissions.
          </p>
        </div>

        <div className="">
          <div className="flex justify-between md:justify-end gap-4">
          <Button
            asChild
            className="bg-[#D22779]"
            size="xl"
          >
            <Link href="/users/add-user">
              <IoAdd className="h-5 w-5" /> Add User
            </Link>
          </Button>
          <Button asChild variant="outline" size="xl">
            <Link href="/users/manage-users">
              <HiOutlineCog6Tooth className="h-6 w-6" />
            </Link>
          </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="relative flex-col gap-2 md:grow-0">
          <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search users by name, email, role, facility"
            className="w-full text-sm rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
            onChange={handleSearchChange}
          />
        </div>

        <div className="flex gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="xl" className="px">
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
            dataHead={tableConfigs.users}
            dataRows={filteredData.users}
            inputs={adminUserConfigs}
          />
        )}
      </div>
    </section>
  );
};

export default Page;
