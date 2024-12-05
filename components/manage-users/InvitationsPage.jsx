"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IoIosLink } from "react-icons/io";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { toast } from "sonner";

// Zod schema for validation
const invitationSchema = z.object({
  invitationTitle: z.string().nonempty("Invitation title is required"),
  role: z.string().nonempty("Role is required"),
  usageLimit: z.string().optional(),
  validFor: z.string().optional(),
});

const tableConfigs = {
  invitations: [
    { key: "title", label: "Title" },
    { key: "role", label: "Role" },
    { key: "created_on", label: "Created On" },
  ],
};

const tableModalConfigs = {
  invitationsFields: {
    title: "title",
    id: "id",
    dataFields: [
      { label: "Role", key: "role" },
      { label: "Created On", key: "created_on" },
    ],
  },
};

const InvitationsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [invitations, setInvitations] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(invitationSchema),
  });

  // Real-time Firestore listener for updates
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "invitations"),
      (snapshot) => {
        const invitationsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setInvitations(invitationsData);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Handle form submit
  const onSubmit = async (data) => {
    try {
      await addDoc(collection(db, "invitations"), {
        title: data.invitationTitle,
        role: data.role,
        created_on: new Date().toLocaleDateString(),
      });

      toast.success("Invitation saved successfully!");
    } catch (error) {
      toast.error("Error adding document: ", error);
      console.error("Error adding document: ", error);
    }
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    invitations: invitations.filter(
      (invitation) =>
        invitation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invitation.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invitation.created_on.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  const handleRoleChange = (value) => {
    setValue("role", value);
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row justify-between mt-8">
      <div className="min-w-0 flex-auto">
        <p className="text-xl font-semibold leading-6 text-gray-900">
          Invitations
        </p>
        <p className="mt-1 truncate text-md leading-5 text-gray-500">
          Invite guest users and manage invitations.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 mt-8"
        >
          {/* Input fields in a row */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex flex-col flex-1 md:flex-[2]">
              <label
                className="mb-1 text-sm font-medium text-gray-700"
                htmlFor="invitationTitle"
              >
                Invitation Title <span className="text-[#D22779]">*</span>
              </label>
              <Input
                id="invitationTitle"
                type="text"
                placeholder="Enter Invitation Title"
                {...register("invitationTitle")}
                className="input"
              />
              {errors.invitationTitle && (
                <span className="text-red-500 text-sm">
                  {errors.invitationTitle.message}
                </span>
              )}
            </div>

            <div className="flex flex-col flex-1">
              <label
                className="mb-1 text-sm font-medium text-gray-700"
                htmlFor="role"
              >
                Role <span className="text-[#D22779]">*</span>
              </label>
              <Select onValueChange={handleRoleChange} defaultValue="">
                <SelectTrigger>
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                  <SelectItem value="inspector">Inspector</SelectItem>
                  <SelectItem value="handler">Handler</SelectItem>
                </SelectContent>
              </Select>
              {errors.role && (
                <span className="text-red-500 text-sm">
                  {errors.role.message}
                </span>
              )}
            </div>
          </div>

          <Button
            type="submit"
            variant="outline"
            className="border-[#D22779] text-[#D22779] md:w-1/5"
            size="xl"
          >
            <>
              <IoIosLink className="h-4 w-4 mr-2" /> Create Link
            </>
          </Button>
        </form>

        <div className="flex justify-between items-center mt-20">
          <div className="relative flex-col gap-2 md:grow-0">
            <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search invitation by title, access type"
              className="w-full text-sm rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
              onChange={handleSearchChange}
            />
          </div>
        </div>

        <div className="grid w-full grid-cols-1 mt-4 overflow-auto">
          {loading ? (
            <Skeleton className="w-full h-[400px] rounded" />
          ) : (
            <TableComponent
              dataHead={tableConfigs.invitations}
              dataRows={filteredData.invitations}
              dataFields={tableModalConfigs.invitationsFields}
              emptyStatusIcon={""}
              emptyStatusTitle="You haven’t added invitations"
              emptyStatusDescription="Invitations you add can be seen and managed here."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default InvitationsPage;
