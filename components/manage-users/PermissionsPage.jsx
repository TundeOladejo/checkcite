import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

const PermissionsPage = () => {
  // Define your groups and actions
  const groups = [
    {
      label: "User Management",
      actions: ["Create, edit, and delete user accounts", "Assign user roles"],
    },
    {
      label: "Inspections",
      actions: [
        "Assign inspection tasks to inspectors",
        "Perform and submit inspections",
        "View assigned tasks",
        "Update task status",
      ],
    },
    {
      label: "Issues",
      actions: [
        "View all flagged issues",
        "View own team and facility issues",
        "View assigned issues",
        "Update issue status",
      ],
    },
    {
      label: "Reports / Analytics",
      actions: [
        "View all reports",
        "View own team and facility reports",
        "View own report",
      ],
    },
    {
      label: "System settings",
      actions: [
        "Modify system settings",
        "Modify settings for own team and facility",
      ],
    },
  ];

  const roles = ["Admin", "Supervisor", "Inspector"];

  // Initialize selectedPermissions state
  const [selectedPermissions, setSelectedPermissions] = useState(
    groups.reduce((acc, group) => {
      group.actions.forEach((action) => {
        acc[group.label] = acc[group.label] || {};
        acc[group.label][action] = {
          Admin: false,
          Supervisor: false,
          Inspector: false,
        };
      });
      return acc;
    }, {})
  );

  // Handle checkbox change
  const handleCheckboxChange = (groupLabel, action, role) => {
    setSelectedPermissions((prev) => ({
      ...prev,
      [groupLabel]: {
        ...prev[groupLabel],
        [action]: {
          ...prev[groupLabel][action],
          [role]: !prev[groupLabel][action][role],
        },
      },
    }));
  };

  return (
    <div className="flex flex-col gap-4 mt-8">
      <div className="flex flex-col gap-4 md:flex-row justify-between items-center">
        <div className="min-w-0 flex-auto">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Permissions
          </p>
          <p className="mt-1 truncate leading-5 text-[#4E5D6C]">
            Permissions define what users have access to based on their role.
          </p>
        </div>

        <div className="flex gap-4 justify-between mt-4">
          <Button className="bg-[#D22779]" size="xl">
            Save Changes
          </Button>
          <Button
            variant="outline"
            size="xl"
            className="border-[#D22779] text-[#D22779]"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Permissions Table */}
      <div className="mt-12">
        <Table className="border border-separate rounded-lg">
          <TableHeader>
            <TableRow>
              <TableHead>Actions</TableHead>
              {roles.map((role) => (
                <TableHead key={role} className="border-none">
                  {role}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((group) => (
              <React.Fragment key={group.label}>
                <TableRow className="bg-[#FCFCFC] border-none">
                  <TableCell colSpan={roles.length + 1}>
                    <strong>{group.label}</strong>
                  </TableCell>
                </TableRow>
                {group.actions.map((action) => (
                  <TableRow
                    key={action}
                    className="hover:bg-gray-50 border-none"
                  >
                    <TableCell className="py-5">{action}</TableCell>
                    {roles.map((role) => (
                      <TableCell key={role}>
                        <Checkbox
                          className=""
                          id={`${group.label}-${action}-${role}`}
                          checked={
                            selectedPermissions[group.label]?.[action]?.[
                              role
                            ] || false
                          }
                          onCheckedChange={() =>
                            handleCheckboxChange(group.label, action, role)
                          }
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default PermissionsPage;
