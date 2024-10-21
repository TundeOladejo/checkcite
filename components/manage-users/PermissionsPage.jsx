import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from "sonner";

const PermissionsPage = () => {
  const groups = [
    { label: "User Management", actions: ["Create, edit, and delete user accounts", "Assign user roles"] },
    { label: "Inspections", actions: ["Assign inspection tasks", "Perform and submit inspections", "View assigned tasks", "Update task status"] },
    { label: "Issues", actions: ["View all flagged issues", "View own team issues", "View assigned issues", "Update issue status"] },
    { label: "Reports / Analytics", actions: ["View all reports", "View team and facility reports", "View own report"] },
    { label: "System settings", actions: ["Modify system settings", "Modify team and facility settings"] },
  ];

  const roles = ["Admin", "Supervisor", "Inspector"];

  // Initialize selectedPermissions state
  const [selectedPermissions, setSelectedPermissions] = useState({});

  // Fetch permissions from Firestore when component mounts
  useEffect(() => {
    const fetchPermissions = async () => {
      const docRef = doc(db, "permissions", "userPermissions");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSelectedPermissions(docSnap.data());
      } else {
        toast.error("No permissions data found, using default.");
        setSelectedPermissions(
          groups.reduce((acc, group) => {
            group.actions.forEach((action) => {
              acc[group.label] = acc[group.label] || {};
              acc[group.label][action] = { Admin: false, Supervisor: false, Inspector: false };
            });
            return acc;
          }, {})
        );
      }
    };
    fetchPermissions();

  }, []);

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

  // Save permissions to Firestore
  const savePermissions = async () => {
    try {
      await setDoc(doc(db, "permissions", "userPermissions"), selectedPermissions);
      toast.success("Permissions saved successfully!");
    } catch (error) {
      toast.error("Error saving permissions: ", error);
    }
  };

  // Reset permissions to default
  const resetPermissions = () => {
    setSelectedPermissions(
      groups.reduce((acc, group) => {
        group.actions.forEach((action) => {
          acc[group.label] = acc[group.label] || {};
          acc[group.label][action] = { Admin: false, Supervisor: false, Inspector: false };
        });
        return acc;
      }, {})
    );
  };

  return (
    <div className="flex flex-col gap-4 mt-8">
      <div>
        <div className="min-w-0 flex-auto">
          <p className="text-xl font-semibold leading-6 text-gray-900">Permissions</p>
          <p className="mt-1 leading-5 text-[#4E5D6C]">
            Permissions define what users have access to based on their role.
          </p>
        </div>

        <div className="flex gap-4 justify-between mt-4">
          <Button className="bg-[#D22779]" size="xl" onClick={savePermissions}>
            Save Changes
          </Button>
          <Button variant="outline" size="xl" className="border-[#D22779] text-[#D22779]" onClick={resetPermissions}>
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
                <TableHead key={role} className="border-none">{role}</TableHead>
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
                  <TableRow key={action} className="hover:bg-gray-50 border-none">
                    <TableCell className="py-5">{action}</TableCell>
                    {roles.map((role) => (
                      <TableCell key={role}>
                        <Checkbox
                          id={`${group.label}-${action}-${role}`}
                          checked={selectedPermissions[group.label]?.[action]?.[role] || false}
                          onCheckedChange={() => handleCheckboxChange(group.label, action, role)}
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
