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
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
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
    const querySnapshot = await getDocs(collection(db, "organizations"));
    const fetchedOrganizations = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setOrganizations(fetchedOrganizations);
  };

  const handleUpdate = async (updatedData) => {
    if (!updatedData || !updatedData.id) return;
    const inviteRef = doc(db, "organizations", updatedData.id);
    try {
      await updateDoc(inviteRef, updatedData);
      toast.success("Record updated successfully.");
      await fetchUsers();
    } catch (error) {
      console.error("Error updating document:", error);
      toast.error("There was an error updating the record.");
    }
  };

  const handleDelete = async (row) => {
    const docRef = doc(db, "organizations", row.id); // Get the document reference using the row ID

    try {
      // Delete the document from Firestore
      await deleteDoc(docRef);

      // Call the API route to delete the user from Firebase Authentication
      const response = await fetch('/api/delete-user', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uid: row.userId }), // Pass the user's UID
      });

      if (!response.ok) {
        throw new Error('Failed to delete user from Firebase Authentication');
      }

      // Update the local state by removing the deleted invite
      setOrganizations((prevOrganizations) =>
        prevOrganizations.filter((organization) => organization.id !== row.id)
      );

      toast.success('Record deleted successfully.');
    } catch (error) {
      console.error('Error deleting document or user:', error);
      toast.error('Failed to delete user. Please try again.');
    }
  };

  const addDviToFirebase = async (itemId) => {
    const docRef = doc(db, 'organizations', itemId);
    const organization = users.find(org => org.id === itemId);
  
    try {
      await updateDoc(docRef, {
        hasDvi: true,
        dviAddedAt: new Date().toISOString(),
        itemId: itemId,
      }, { merge: true });
      
      // Send email notification
      await fetch('/api/send-dvi-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: organization.email,
          organizationName: organization.organizationName
        }),
      });
  
      await fetchUsers();
      return true;
    } catch (error) {
      console.error("Error adding DVI:", error);
      throw error;
    }
  };
  
  const removeDviFromFirebase = async (itemId) => {
    const docRef = doc(db, 'organizations', itemId);
    const organization = users.find(org => org.id === itemId);
  
    try {
      await updateDoc(docRef, {
        hasDvi: false,
        dviRemovedAt: new Date().toISOString(),
      });
      
      // Send email notification
      await fetch('/api/revoke-dvi-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: organization.email,
          organizationName: organization.organizationName
        }),
      });
  
      await fetchUsers();
      return true;
    } catch (error) {
      console.error("Error removing DVI:", error);
      throw error;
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
              ...user
            }))}
            dataFields={tableModalConfigs.usersFields}
            handleDelete={handleDelete}
            handleUpdate={handleUpdate}
            addDviToFirebase={addDviToFirebase}
            removeDviFromFirebase={removeDviFromFirebase}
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
