"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { IoAdd, IoFilterOutline } from "react-icons/io5";
import { HiOutlineCog6Tooth } from "react-icons/hi2";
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
import { db, auth } from "@/lib/firebase";
import { doc, deleteDoc, updateDoc } from "firebase/firestore";
import { deleteUser } from "firebase/auth";
import { toast } from "sonner";
import { fetchUsers } from "@/lib/fetchUsers";
import { createClient } from "@/lib/supabase/client";


const tableConfigs = {
  users: [
    { key: "email", label: "Name" },
    { key: "role", label: "Role" },
    { key: "facility", label: "Facility" },
  ],
};

const tableModalConfigs = {
  usersFields: {
    title: "email",
    id: "id",
    dataFields: [
      { label: "Role", key: "role" },
      { label: "Facility", key: "facility" },
    ],
  },
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [userRole, setUserRole] = useState("");
  const { adminUserConfigs } = ActivityConfigs();
  const [userOrganizationId, setOrganizationId] = useState("");
  const supabase = createClient();


  useEffect(() => {
    const role = localStorage.getItem("userRole");
    setUserRole(role);

    const fetchData = async () => {
      setLoading(true);
      const usersData = await fetchUsers();
      setUsers(usersData);
      setLoading(false);
    };

    fetchData();
  }, []);


  const handleUpdate = async (updatedData) => {
    try {
      const { id, email, role, userId, organizationId, facilities } = updatedData;

      const { error } = await supabase
        .from("Invite")
        .update({
          email,
          role,
          userId,
          organizationId,
          facilities,
        })
        .eq("id", id)
        .select();

      if (error) {
        console.error("Supabase update error:", error.message);
        toast.error("Failed to update user info.");
        return;
      }

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === updatedData.id ? { ...user, ...updatedData } : user
        )
      );

      toast.success("User updated successfully.");
      // Optionally update local state here
    } catch (error) {
      console.error("Unexpected error:", error.message);
      toast.error("Something went wrong during the update.");
    }
  };


  const handleDelete = async (row) => {
    try {
      // Delete the record from the Invite table in Supabase
      const { error } = await supabase
        .from("Invite")
        .delete()
        .eq("id", row.id);

      if (error) {
        throw new Error("Failed to delete user from database: " + error.message);
      }

      // Optional: Call your API route to delete the user from Supabase Auth
      const response = await fetch("/api/delete-user", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uid: row.userId }), // Use Supabase Auth UID
      });

      if (!response.ok) {
        throw new Error("Failed to delete user from Supabase Auth");
      }

      // Remove from local state
      setUsers((prev) => prev.filter((invite) => invite.id !== row.id));
      toast.success("User deleted successfully.");
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user. Please try again.", error);
    }
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  // Filter users based on the role and search term
  const filteredData = {
    users: users.filter((user) => {
      // Filter based on role for supervisors
      const isSupervisor = userRole === "supervisor";
      const isInspector = user.role === "inspector";

      // Apply search term filtering
      const matchesSearch =
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(user.facilities) &&
          user.facilities.some((facility) =>
            facility.name?.toLowerCase().includes(searchTerm.toLowerCase())
          ));

      // Return true for supervisors only if the user is an inspector
      return isSupervisor ? isInspector && matchesSearch : matchesSearch;
    }),
  };

  return (
    <section id="tour3-step2" className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">Users</p>
          <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
            Add and manage user profiles, roles, and permissions.
          </p>
        </div>

        <div className="">
          <div className="flex justify-between md:justify-end gap-4">
            {userRole === "supervisor" ? (
              <Button asChild className="bg-[#D22779]" size="xl">
                <Link href="#">
                  <IoAdd className="h-5 w-5" /> Create Task
                </Link>
              </Button>
            ) : (
              <div className="flex justify-between md:justify-end gap-4">
                <div>
                  <Button asChild className="bg-[#D22779]" size="xl">
                    <Link id="tour1-step3" href="/users/add-user">
                      <IoAdd className="h-5 w-5" /> Add User
                    </Link>
                  </Button>
                </div>

                <div>
                  <Button asChild variant="outline" size="xl">
                    <Link href="/users/manage-users">
                      <HiOutlineCog6Tooth className="h-6 w-6" />
                    </Link>
                  </Button>
                </div>
              </div>
            )}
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
            dataRows={filteredData.users.map((user) => ({
              ...user,
              facility: Array.isArray(user.facilities)
                ? user.facilities.map((facility) => facility.name).join(", ")
                : "No Facilities",
            }))}
            dataFields={tableModalConfigs.usersFields}
            handleDelete={handleDelete}
            handleUpdate={handleUpdate}
            hasAction={true}
            inputs={adminUserConfigs}
            emptyStatusIcon={
              <Image src="/noUsers.svg" alt="Image" width={40} height={64} />
            }
            emptyStatusTitle="You haven’t added users"
            emptyStatusDescription="All users you add will appear, and can be managed here."
          />
        )}
      </div>
    </section>
  );
};

export default Page;
