import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import { faker } from "@faker-js/faker";
import { IoAdd } from "react-icons/io5";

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

// Generate fake user data
const generateFakeRoles = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    role_name: faker.helpers.uniqueArray(
      ["Admin", "Supervisor", "Inspector", "Vendors"],
      1
    )[0], // Correctly get a single role name
    users_num: faker.number.int(100),
  }));
};

// Generate fake custom roles data
const generateFakeCustomRoles = (numUsers) => {
  return Array.from({ length: numUsers }, () => ({
    role_name: faker.helpers.uniqueArray(
      ["Custom Role A", "Custom Role B", "Custom Role C"],
      1
    )[0], // Correctly get a single custom role name
    users_num: faker.number.int(100),
    created_on: faker.date.past().toLocaleDateString(), // Format the date as needed
  }));
};

const RolesPage = () => {
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState([]);
  const [customRoles, setCustomRoles] = useState([]);

  useEffect(() => {
    setTimeout(() => {
      setRoles(generateFakeRoles(4));
      setCustomRoles(generateFakeCustomRoles(1)); // Generate fake custom roles
      setLoading(false);
    }, 1000);
  }, []);
  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row justify-between mt-8">
        <div className="min-w-0 flex-auto">
          <p className="text-xl font-semibold leading-6 text-gray-900">Roles</p>
          <p className="mt-1 truncate leading-5 text-[#4E5D6C]">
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
          <TableComponent dataHead={tableConfigs.roles} dataRows={roles} />
        )}
      </div>

      {/* Custom Roles Section */}
      <div className="min-w-0 flex-auto mt-8">
        <p className="text-lg font-semibold leading-6 text-gray-900">
          Custom Roles
        </p>
        <p className="mt-1 truncate text-md leading-5 text-gray-500">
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
          />
        )}
      </div>
    </div>
  );
};

export default RolesPage;
