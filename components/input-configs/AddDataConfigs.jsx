import { getStates } from 'nigeria-states-lga-select';
import { fetchLocations } from '@/lib/fetchLocations';
import { fetchFacilityTypes } from '@/lib/fetchFacilityTypes';
import { useEffect, useState } from 'react';

const AddDataConfigs = () => {
  const [locations, setLocations] = useState([]);
  const [facilityTypes, setFacilityTypes] = useState([]);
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

        // fetch facility types
        const fetchedTypes = await fetchFacilityTypes();
        const typesData = fetchedTypes.map(doc => ({
          value: doc.value,
          label: doc.typeName,
        }));
        setFacilityTypes(typesData);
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

  const addFacilityTypeConfigs = [
    {
      type: "text",
      id: "typeName",
      name: "typeName",
      label: "Facility Type Name",
      placeholder: "Enter facility type name",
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
      required: true,
    },
    {
      type: "select",
      id: "type",
      name: "type",
      label: "Type",
      options: facilityTypes,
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

  const addCategoryConfigs = [
    {
      type: "text",
      id: "category",
      name: "category",
      label: "Category Name",
      placeholder: "Enter category name",
      required: true,
    },
    {
      type: "textarea",
      id: "description",
      name: "description",
      label: "Description",
      placeholder: "Description",
      required: false
    },
    {
      type: "select",
      id: "categoryStatus",
      name: "categoryStatus",
      label: "Status",
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
      required: true,
    },
  ];

  return { addLocationConfigs, addFacilityConfigs, addFacilityTypeConfigs, addCategoryConfigs };
};

export default AddDataConfigs;
