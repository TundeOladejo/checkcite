import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import { IoAdd } from "react-icons/io5";
import { collection, getDocs, query, where } from "firebase/firestore"; // Firestore imports
import { db } from "@/lib/firebase"; // Your firebase configuration

const tableConfigs = {
  roles: [
    { key: "role_name", label: "Role Name" },
    { key: "users_num", label: "No. Of Users" },
  ],
  custom_roles: [
    { key: "role_name", label: "Role Name" },
    { key: "users_num", label: "No. Of Users" },
    { key: "created_on", label: "Created On" },
  ],
};

const tableModalConfigs = {
  rolesFields: {
    title: "role_name",
    id: "id",
    dataFields: [{ label: "No. Of Users", key: "users_num" }],
  },
  customRolesFields: {
    title: "role_name",
    id: "id",
    dataFields: [
      { label: "No. Of Users", key: "users_num" },
      { label: "Created On", key: "created_on" },
    ],
  },
};

const RolesPage = () => {
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState([]);
  const [customRoles, setCustomRoles] = useState([]);

  // Function to fetch role data from Firestore
  const fetchRolesData = async () => {
    try {
      const rolesArray = ["admin", "supervisor", "inspector", "handler"];
      const rolesData = [];

      for (const role of rolesArray) {
        // Query Firestore for the number of users per role
        const roleQuery = query(
          collection(db, "invites"),
          where("role", "==", role)
        );
        const roleSnapshot = await getDocs(roleQuery);
        rolesData.push({
          role_name: role,
          users_num: roleSnapshot.size, // Number of users assigned to this role
        });
      }

      setRoles(rolesData);
    } catch (error) {
      console.error("Error fetching roles data:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchRolesData();
      // Custom roles logic remains for now (you can later update this to fetch from Firestore as well)
      setCustomRoles([
        { role_name: "Custom Role A", users_num: 3, created_on: "01/10/2024" },
      ]);
      setLoading(false);
    };

    loadData();
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row justify-between mt-8">
        <div className="min-w-0 flex-auto">
          <p className="text-xl font-semibold leading-6 text-gray-900">Roles</p>
          <p className="mt-1 leading-5 text-[#4E5D6C]">
            Roles determine the level of access each user is granted.
          </p>
        </div>

        <div className="flex gap-4 justify-between">
          <Button className="bg-[#D22779]" size="xl">
            <span className="flex items-center">
              <IoAdd className="h-5 w-5" /> Create Custom Role
            </span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row mt-12">
        <p className="text-lg font-semibold leading-6 text-gray-900">
          Default Roles
        </p>
      </div>

      <div className="grid w-full grid-cols-1 mt-4 overflow-auto">
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.roles}
            dataRows={roles}
            dataFields={tableModalConfigs.rolesFields}
            emptyStatusIcon={""}
            emptyStatusTitle="You haven’t added roles"
            emptyStatusDescription="Roles you add can be seen and managed here."
          />
        )}
      </div>

      {/* Custom Roles Section */}
      <div className="min-w-0 flex-auto mt-8">
        <p className="text-lg font-semibold leading-6 text-gray-900">
          Custom Roles
        </p>
        <p className="mt-1 text-md leading-5 text-gray-500">
          These are roles with permissions that fall outside of the default
          scope.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 mt-4 overflow-auto">
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.custom_roles}
            dataRows={customRoles}
            dataFields={tableModalConfigs.customRolesFields}
            emptyStatusIcon={""}
            emptyStatusTitle="You haven’t added custom roles"
            emptyStatusDescription="Custom roles you add can be seen and managed here."
          />
        )}
      </div>
    </div>
  );
};

export default RolesPage;
