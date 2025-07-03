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
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const tableConfigs = {
  users: [
    { key: "organizationName", label: "Organization Name" },
    { key: "groupEmail", label: "Organization Email" },
    { key: "email", label: "Contact Person" },
    { key: "role", label: "Role" },
    { key: "hasDvi", label: "DVI?" },
  ],
};

const tableModalConfigs = {
  usersFields: {
    title: "email",
    id: "id",
    dataFields: [
      { label: "Role", key: "role" },
      { label: "Organization Name", key: "organizationName" },
      { label: "DVI", key: "hasDvi" },
      { key: "groupEmail", label: "Group Email" },
    ],
  },
};

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [users, setOrganizations] = useState([]);
  const [userRole, setUserRole] = useState("");
  const { organizationConfigs } = ActivityConfigs();
  const supabase = createClient();

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    setUserRole(role);

    const fetchData = async () => {
      setLoading(true);
      await fetchUsers();
      setLoading(false);
    };
    fetchData();
  }, []);

  const fetchUsers = async () => {
    const { data, error } = await supabase.from("Organization").select("*");
    if (error) {
      console.error("Error fetching organizations:", error);
      toast.error("Error fetching organizations.");
      return;
    }
    setOrganizations(data);
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;

    const { error } = await supabase
      .from("Organization")
      .update(updatedData)
      .eq("id", updatedData.id);

    if (error) {
      console.error("Error updating organization:", error);
      toast.error("There was an error updating the record.");
    } else {
      toast.success("Record updated successfully.");
      await fetchUsers();
    }
  };

  const handleDelete = async (row) => {
    try {
      // 1. Delete invites
      const { error: inviteError } = await supabase
        .from("Invite")
        .delete()
        .eq("userId", row.userId); // Ensure row.userId is available

      if (inviteError) throw inviteError;

      // 2. Delete organization
      const { error: orgError } = await supabase
        .from("Organization")
        .delete()
        .eq("id", row.id);

      if (orgError) throw orgError;

      // 3. Delete auth user via API route
      const authRes = await fetch("/api/delete-organization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: row.userId,
          email: row.email,
          groupEmail: row.groupEmail,
          organizationName: row.organizationName,
        }),
      });

      if (!authRes.ok) {
        const result = await authRes.json();
        throw new Error(result.error || "Failed to delete authentication.");
      }

      // 4. Update state
      setOrganizations((prevOrganizations) =>
        prevOrganizations.filter((organization) => organization.id !== row.id)
      );

      toast.success("Record and authentication deleted successfully.");
    } catch (error) {
      console.error("Error deleting organization:", error);
      toast.error(`Failed to delete organization: ${error.message}`);
    }
  };

  const addDviToSupabase = async (itemId) => {
    const organization = users.find((org) => org.id === itemId);

    const { error } = await supabase
      .from("Organization")
      .update({
        hasDvi: true,
        dviAddedAt: new Date().toISOString(),
        itemId: itemId,
      })
      .eq("id", itemId);

    if (error) {
      console.error("Error adding DVI:", error);
      throw error;
    }

    await fetch("/api/send-dvi-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: organization.email,
        organizationName: organization.organizationName,
      }),
    });

    await fetchUsers();
    return true;
  };

  const removeDviFromSupabase = async (itemId) => {
    const organization = users.find((org) => org.id === itemId);

    const { error } = await supabase
      .from("Organization")
      .update({
        hasDvi: false,
        dviRemovedAt: new Date().toISOString(),
      })
      .eq("id", itemId);

    if (error) {
      console.error("Error removing DVI:", error);
      throw error;
    }

    await fetch("/api/revoke-dvi-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: organization.email,
        organizationName: organization.organizationName,
      }),
    });

    await fetchUsers();
    return true;
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    users: users.filter((user) => {
      const isSupervisor = userRole === "supervisor";
      const isInspector = user.role === "inspector";

      const matchesSearch =
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(user.facilities) &&
          user.facilities.some((facility) =>
            facility.name?.toLowerCase().includes(searchTerm.toLowerCase())
          ));

      return isSupervisor ? isInspector && matchesSearch : matchesSearch;
    }),
  };

  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Organizations
          </p>
          <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
            Add and manage organization profiles, roles, and permissions.
          </p>
        </div>

        <div className="">
          <div className="flex justify-between md:justify-end gap-4">
            <div className="flex justify-between md:justify-end gap-4">
              <Button asChild className="bg-[#D22779]" size="xl">
                <Link href="/organizations/add-organization">
                  <IoAdd className="h-5 w-5" /> Add Organization
                </Link>
              </Button>

              <Button asChild variant="outline" size="xl">
                <Link href="/organizations/manage-organizations">
                  <HiOutlineCog6Tooth className="h-6 w-6" />
                </Link>
              </Button>
            </div>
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
            }))}
            dataFields={tableModalConfigs.usersFields}
            handleDelete={handleDelete}
            handleUpdate={handleUpdate}
            addDviToFirebase={addDviToSupabase}
            removeDviFromFirebase={removeDviFromSupabase}
            userRole={userRole}
            hasAction={true}
            inputs={organizationConfigs}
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
