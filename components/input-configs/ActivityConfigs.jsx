import { fetchFacilities } from '@/lib/fetchFacilities';
import { useEffect, useState } from 'react';

const ActivityConfigs = () => {
  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch locations
        const facilitiesData = await fetchFacilities();
        const facilityData = facilitiesData.map(doc => ({
          value: doc.id,
          name: doc.facilityName,
          type: doc.type,
          location: doc.location
        }));
        setFacilities(facilityData);
      } catch (error) {
        console.error("Error loading data", error);
      }
    };

    loadData();
  }, []);

  const adminUserConfigs = [
    {
      type: "text",
      id: "email",
      name: "email",
      label: "Email Address",
      placeholder: "johndoe@example.com",
      required: true,
    },
    {
      type: "select",
      id: "role",
      name: "role",
      label: "Role",
      options: [
        { value: "admin", label: "Admin" },
        { value: "supervisor", label: "Supervisor" },
        { value: "inspector", label: "Inspector" },
        { value: "handler", label: "Handler" },
      ],
      required: true,
    },
    {
      type: "combobox",
      id: "facility",
      name: "facility",
      label: "Facility",
      comboBoxData: facilities,
    },
  ];

  const organizationConfigs = [
    {
      type: "text",
      id: "email",
      name: "email",
      label: "Email Address",
      placeholder: "johndoe@example.com",
      required: true,
    },
    {
      type: "select",
      id: "role",
      name: "role",
      label: "Role",
      options: [
        { value: "admin", label: "Admin" },
        { value: "super-admin", label: "Super Admin" },
      ],
      required: true,
    },
    {
      type: "text",
      id: "organizationName",
      name: "organizationName",
      label: "Organization Name",
      placeholder: "Xyz Company",
      required: true,
    },
    {
      type: "text",
      id: "groupEmail",
      name: "groupEmail",
      label: "Group Email",
      placeholder: "johndoe@example.com",
    },
  ];


  return { adminUserConfigs, organizationConfigs };
};

export default ActivityConfigs;


