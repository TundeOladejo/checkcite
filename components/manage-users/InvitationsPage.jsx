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
import { faker } from "@faker-js/faker";

const tableConfigs = {
  invitations: [
    { key: "title", label: "Title" },
    { key: "access_type", label: "Access Type" },
    { key: "usage", label: "Usage" },
    { key: "created_on", label: "Created On" },
    { key: "valid_until", label: "Valid Until" },
  ],
};

// Generate fake user data
const generateFakeInvitations = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    title: faker.string.alpha(5),
    access_type: faker.string.alpha(5),
    usage: faker.number.int(10),
    created_on: faker.date.past().toLocaleDateString(),
    valid_until: faker.date.future().toLocaleDateString(),
  }));
};

const InvitationsPage = () => {
  // State to manage input values
  const [invitationTitle, setInvitationTitle] = useState("");
  const [role, setRole] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [validFor, setValidFor] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [invitations, setInvitations] = useState([]);

  useEffect(() => {
    setTimeout(() => {
      setInvitations(generateFakeInvitations(5));
      setLoading(false);
    }, 1000);
  }, []);

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const filteredData = {
    invitations: invitations.filter(
      (invitation) =>
        invitation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invitation.access_type
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        invitation.created_on
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        invitation.valid_until.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log({
      invitationTitle,
      role,
      usageLimit,
      validFor,
    });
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          {/* Input fields in a row */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Invitation Title Input */}
            <div className="flex flex-col flex-1 md:flex-[2]">
              {" "}
              {/* Adjusted width for Invitation Title */}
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
                value={invitationTitle}
                onChange={(e) => setInvitationTitle(e.target.value)}
                className="input"
              />
            </div>

            {/* Role Select Input */}
            <div className="flex flex-col flex-1">
              <label
                className="mb-1 text-sm font-medium text-gray-700"
                htmlFor="role"
              >
                Role <span className="text-[#D22779]">*</span>
              </label>
              <Select
                value={role}
                onChange={setRole}
                className="input"
                defaultValue=""
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  {/* Add more roles as needed */}
                </SelectContent>
              </Select>
            </div>

            {/* Usage Limit Input */}
            <div className="flex flex-col flex-1">
              <label
                className="mb-1 text-sm font-medium text-gray-700"
                htmlFor="usageLimit"
              >
                Usage Limit <span className="text-[#D22779]">*</span>
              </label>
              <Input
                id="usageLimit"
                type="number"
                placeholder="Enter Usage Limit"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                className="input"
              />
            </div>

            {/* Valid For Select Input */}
            <div className="flex flex-col flex-1">
              <label
                className="mb-1 text-sm font-medium text-gray-700"
                htmlFor="validFor"
              >
                Valid Until
              </label>
              <Select
                value={validFor}
                onChange={setValidFor}
                className="input"
                defaultValue=""
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Validity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-day">1 Day</SelectItem>
                  <SelectItem value="7-days">7 Days</SelectItem>
                  <SelectItem value="30-days">30 Days</SelectItem>
                  {/* Add more validity options as needed */}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Submit Button */}
          <Button variant="outline" className="border-[#D22779] text-[#D22779] md:w-1/5" size="xl">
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
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default InvitationsPage;
