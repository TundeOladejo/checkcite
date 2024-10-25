import { fetchFacilities } from '@/lib/fetchFacilities';
import { useEffect, useState } from 'react';

const ActivityConfigs = () => {
  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch locations
        const fetchedFacilities = await fetchFacilities();
        setFacilities(fetchedFacilities);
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
        { value: "visitor", label: "Visitor" },
      ],
      required: true,
    },
      {
        type: "combobox",
        id: "facility",
        name: "facility",
        label: "Facility",
        comboBoxData: facilities,
        required: true,
      },
  ];


  return { adminUserConfigs };
};

export default ActivityConfigs;


