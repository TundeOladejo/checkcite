"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { IoAdd } from "react-icons/io5";
import { FiArrowLeft } from "react-icons/fi";
import { z } from "zod";
import { toast } from "sonner";

const inviteSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  role: z.string().min(1, { message: "Role is required" }),
  organizationName: z.string(),
});

const Page = () => {
  const router = useRouter();
  const [invites, setInvites] = useState([
    { email: "", role: "", organizationName: "", groupEmail: "" },
  ]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const roleOptions = [
    { value: "super-admin", label: "Super Admin" },
    { value: "admin", label: "Admin" },
  ];

  const handleInputChange = (index, field, value) => {
    const updatedInvites = [...invites];
    updatedInvites[index][field] = value;
    setInvites(updatedInvites);
  };

  const hasFormDuplicates = (invites) => {
    const seenEmails = new Set();
    const seenOrgNames = new Set();
    const seenGroupEmails = new Set();

    for (const invite of invites) {
      const email = invite.email.trim().toLowerCase();
      const orgName = invite.organizationName.trim().toLowerCase();
      const groupEmail = invite.groupEmail.trim().toLowerCase();

      if (
        seenEmails.has(email) ||
        seenOrgNames.has(orgName) ||
        seenGroupEmails.has(groupEmail)
      ) {
        return true;
      }

      if (email) seenEmails.add(email);
      if (orgName) seenOrgNames.add(orgName);
      if (groupEmail) seenGroupEmails.add(groupEmail);
    }

    return false;
  };

  const handleRemoveInvite = (index) => {
    const updatedInvites = invites.filter((_, i) => i !== index);
    setInvites(updatedInvites);
  };

  const handleAddInvite = () => {
    if (invites.length < 10) {
      setInvites([
        ...invites,
        { email: "", role: "", organizationName: "", groupEmail: "" },
      ]);
    }
  };

  const validateInvites = () => {
    const validationErrors = invites.map((invite) => {
      const result = inviteSchema.safeParse(invite);
      if (!result.success) {
        const errorMessages = result.error.issues.reduce((acc, issue) => {
          acc[issue.path[0]] = issue.message;
          return acc;
        }, {});
        return errorMessages;
      }
      return null;
    });

    setErrors(validationErrors);
    return validationErrors.every((err) => err === null);
  };

  const handleSubmit = async () => {
    const isValid = validateInvites();

    if (!isValid) {
      toast.error("Please fix validation errors.");
      return;
    }

    if (hasFormDuplicates(invites)) {
      toast.error("Duplicate entries found in the form. Please check your inputs.");
      return;
    }

    setLoading(true);
    let hasError = false;

    try {
      for (const invite of invites) {
        const response = await fetch("/api/send-organization-invite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: invite.email,
            organizationName: invite.organizationName,
            role: invite.role,
            groupEmail: invite.groupEmail,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          toast.error(
            `Failed to send invite to ${invite.email}: ${result.error || result.details || "Unknown error"}`
          );
          hasError = true;
          break;
        }
      }

      if (!hasError) {
        toast.success("Invite(s) saved and email(s) sent successfully!");
        router.push("/organizations");
      }
    } catch (error) {
      console.error(error);
      toast.error(`Error sending invites: ${error.message}`);
    } finally {
      setLoading(false);
    }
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
            <p className="text-xl font-semibold leading-6 text-gray-900">Add Organization</p>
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
            disabled={loading}
          >
            {loading ? (
              <span className="relative flex h-4 w-4 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
              </span>
            ) : (
              "Submit"
            )}
          </Button>
        </div>
      </div>

      <div className="mt-5">
        {invites.map((invite, index) => (
          <div key={index} className="flex-col md:flex-row gap-2 mb-4 border-b md:border-b-0 pb-8 md:pb-0">
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-end">
              <div className="w-full md:w-2/5 order-2 md:order-1">
                <label className="block text-sm font-medium text-gray-700">
                  Handler Email <span className="text-[#D22779]">*</span>
                </label>
                <Input
                  type="email"
                  placeholder="Email"
                  value={invite.email}
                  onChange={(e) => handleInputChange(index, "email", e.target.value)}
                  className="border p-2 rounded w-full text-sm"
                />
                {errors[index]?.email && (
                  <p className="text-red-500 text-sm">{errors[index]?.email}</p>
                )}
              </div>

              <div className="w-full md:w-1/5 order-3 md:order-2">
                <label className="block text-sm font-medium text-gray-700">
                  Role <span className="text-[#D22779]">*</span>
                </label>
                <Select
                  value={invite.role}
                  onValueChange={(value) => handleInputChange(index, "role", value)}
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
                {errors[index]?.role && (
                  <p className="text-red-500 text-sm">{errors[index]?.role}</p>
                )}
              </div>

              <div className="w-full md:w-2/5 order-4 md:order-3">
                <label className="block text-sm font-medium text-gray-700">Organization Name</label>
                <Input
                  type="text"
                  className="text-sm"
                  value={invite.organizationName}
                  placeholder="Organization Name"
                  onChange={(e) => handleInputChange(index, "organizationName", e.target.value)}
                />
                {errors[index]?.organizationName && (
                  <p className="text-red-500 text-sm">{errors[index]?.organizationName}</p>
                )}
              </div>

              <div className="w-full md:w-2/5 order-2 md:order-1">
                <label className="block text-sm font-medium text-gray-700">Group Email</label>
                <Input
                  type="email"
                  placeholder="Group Email"
                  value={invite.groupEmail}
                  onChange={(e) => handleInputChange(index, "groupEmail", e.target.value)}
                  className="border p-2 rounded w-full text-sm"
                />
                {errors[index]?.groupEmail && (
                  <p className="text-red-500 text-sm">{errors[index]?.groupEmail}</p>
                )}
              </div>

              <div className="w-full md:w-auto order-1 md:order-4">
                <button
                  className="text-red-600 text-sm font-medium"
                  onClick={() => handleRemoveInvite(index)}
                >
                  Remove
                </button>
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
              <IoAdd className="h-5 w-5" /> {invites.length < 1 ? "Add New" : "Add Another"}
            </span>
          </Button>
        )}
      </div>

      <div className="flex md:hidden gap-4 justify-between mt-8">
        <Button className="bg-[#D22779] w-full" size="xl" onClick={handleSubmit} disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </section>
  );
};

export default Page;
