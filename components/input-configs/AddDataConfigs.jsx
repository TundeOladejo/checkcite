import { getStates } from 'nigeria-states-lga-select';
import { fetchLocations } from '@/lib/fetchLocations';
import { useEffect, useState } from 'react';

const AddDataConfigs = () => {
  const [locations, setLocations] = useState([]);
  const [statesArray, setStatesArray] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch locations
        const fetchedLocations = await fetchLocations();
        const locationsData = fetchedLocations.map(doc => ({
          value: doc.id,
          name: doc.address,
        }));
        setLocations(locationsData);

        // Get states and convert to array format
        const states = getStates();
        const statesArrayData = states.map((state) => ({
          name: state,
          value: state,
        }));
        setStatesArray(statesArrayData);
      } catch (error) {
        console.error("Error loading data", error);
      }
    };

    loadData();
  }, []);

  const addLocationConfigs = [
    {
      type: "text",
      id: "country",
      name: "country",
      label: "Country",
      placeholder: "Nigeria",
      isDisabled: true,
    },
    {
      type: "combobox",
      id: "state",
      name: "state",
      label: "State",
      comboBoxData: statesArray,
      required: true,
    },
    {
      type: "text",
      id: "address",
      name: "address",
      label: "Address",
      placeholder: "Input your address",
      required: true,
    },
  ];

  const addFacilityConfigs = [
    {
      type: "text",
      id: "facilityName",
      name: "facilityName",
      label: "Facility Name",
      placeholder: "Enter facility name",
    },
    {
      type: "select",
      id: "type",
      name: "type",
      label: "Type",
      options: [
        { value: "branch", label: "Branch" },
        { value: "charge-station", label: "Charge Station" },
        { value: "swap-station", label: "Swap Station" },
        { value: "head-office", label: "Head Office" },
        { value: "cafe-one", label: "Cafe One" },
        { value: "swap-shed", label: "Swap Shed" },
      ],
      required: true,
    },
    {
      type: "combobox",
      id: "location",
      name: "location",
      label: "Location",
      comboBoxData: locations,
      required: true,
    },
    {
      type: "select",
      id: "status",
      name: "status",
      label: "Status",
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
        { value: "maintenance", label: "Maintenance" },
      ],
      required: true,
    },
  ];

  return { addLocationConfigs, addFacilityConfigs };
};

export default AddDataConfigs;
