"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const Page = () => {
  // State to manage multiple invite rows
  const [invites, setInvites] = useState([
    { email: "", role: "", facility: "" },
  ]);

  // Function to handle input change
  const handleInputChange = (index, field, value) => {
    const updatedInvites = [...invites];
    updatedInvites[index][field] = value;
    setInvites(updatedInvites);
  };

  // Function to add a new invite row (max 10 rows)
  const handleAddInvite = () => {
    if (invites.length < 10) {
      setInvites([...invites, { email: "", role: "", facility: "" }]);
    }
  };

  // Function to remove an invite row
  const handleRemoveInvite = (index) => {
    const updatedInvites = invites.filter((_, i) => i !== index);
    setInvites(updatedInvites);
  };

  // Function to handle form submission
  const handleSubmit = () => {
    // Process the invites (e.g., send to server or API)
    console.log("Invites: ", invites);
  };

  return (
    <section className="overflow-y-auto p-4">
      <div className="flex flex-col gap-4 md:flex-row justify-between">
        <div className="min-w-0 flex-auto">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Add User
          </p>
          <p className="mt-1 truncate text-md leading-5 text-gray-500">
            Send up to 10 invite links at once.
          </p>
        </div>

        <div className="flex gap-4 justify-between">
          <Button
            className="bg-[#D22779] max-w-[109px] md:w-full"
            size="xl"
            onClick={handleSubmit}
          >
            Submit
          </Button>
        </div>
      </div>

      <div className="mt-8">
        {invites.map((invite, index) => (
          <div key={index} className="flex flex-col gap-2 mb-4">
            <div className="flex gap-4 items-end"> {/* Align items to bottom */}
              <div className="w-full md:w-1/3">
                <label className="block text-sm font-medium text-gray-700">
                  Email <span className="text-[#D22779]">*</span>
                </label>
                <input
                  type="email"
                  placeholder="Email"
                  value={invite.email}
                  onChange={(e) =>
                    handleInputChange(index, "email", e.target.value)
                  }
                  className="border p-2 rounded w-full"
                />
              </div>

              <div className="w-full md:w-1/3">
                <label className="block text-sm font-medium text-gray-700">
                  Role <span className="text-[#D22779]">*</span>
                </label>
                <select
                  value={invite.role}
                  onChange={(e) =>
                    handleInputChange(index, "role", e.target.value)
                  }
                  className="border p-2 rounded w-full"
                >
                  <option value="">Select Role</option>
                  <option value="admin">Admin</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="inspector">Inspector</option>
                  <option value="visitor">Visitor</option>
                </select>
              </div>

              <div className="w-full md:w-1/3">
                <label className="block text-sm font-medium text-gray-700">
                  Assign to Facility (optional)
                </label>
                <input
                  type="text"
                  placeholder="Select facility"
                  value={invite.facility}
                  onChange={(e) =>
                    handleInputChange(index, "facility", e.target.value)
                  }
                  className="border p-2 rounded w-full"
                />
              </div>

              <Button
                variant="outline"
                className="px-4 text-md md:w-1/12"
                onClick={() => handleRemoveInvite(index)}
              >
                Remove
              </Button>
            </div>
          </div>
        ))}

        {invites.length < 10 && (
          <Button
            size="xl"
            className="mt-4 bg-[#D22779]"
            onClick={handleAddInvite}
          >
            Add Another
          </Button>
        )}
      </div>
    </section>
  );
};

export default Page;
