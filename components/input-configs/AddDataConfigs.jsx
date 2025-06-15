import { getStates } from "nigeria-states-lga-select";
import { fetchLocations } from "@/lib/fetchLocations";
import { fetchFacilityTypes } from "@/lib/fetchFacilityTypes";
import { useEffect, useState } from "react";
import { vehicleBodyTypes } from "@/utils/vehicleBodyTypes";

const AddDataConfigs = () => {
  const [locations, setLocations] = useState([]);
  const [bodyTypes, setVehicleBodyTypes] = useState([]);
  const [facilityTypes, setFacilityTypes] = useState([]);
  const [statesArray, setStatesArray] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch locations
        const fetchedLocations = await fetchLocations();
        const locationsData = fetchedLocations.map((doc) => ({
          value: doc.id,
          name: doc.address,
        }));
        setLocations(locationsData);

        const fetchVehicleBodyTypes = vehicleBodyTypes
        setVehicleBodyTypes(fetchVehicleBodyTypes)

        // Get states and convert to array format
        const states = getStates();
        const statesArrayData = states.map((state) => ({
          name: state,
          value: state,
        }));
        setStatesArray(statesArrayData);

        // fetch facility types
        const fetchedTypes = await fetchFacilityTypes();
        const typesData = fetchedTypes.map((doc) => ({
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

  const addDviTypeConfigs = [
    {
      type: "text",
      id: "typeName",
      name: "typeName",
      label: "DVI Type Name",
      placeholder: "Enter dvi type name",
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
      required: false,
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

  const addDviCategoryConfigs = [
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
      required: false,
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

  const addVehicleConfigs = [
    {
      type: "text",
      id: "make",
      name: "make",
      label: "Make",
      placeholder: "Enter vehicle make",
      required: true,
    },
    {
      type: "text",
      id: "model",
      name: "model",
      label: "Model",
      placeholder: "Enter vehicle model",
      required: true,
    },
    {
      type: "text",
      id: "year",
      name: "year",
      label: "Model Year",
      placeholder: "Enter model year",
      required: true,
    },
    {
      type: "select",
      id: "gearBox",
      name: "gearBox",
      label: "Gear Box",
      options: [
        { value: "manual", label: "Manual" },
        { value: "automatic", label: "Automatic" },
      ],
      required: true,
    },
    {
      type: "text",
      id: "vin",
      name: "vin",
      label: "VIN",
      placeholder: "Enter vehicle VIN",
      required: true,
    },
    {
      type: "text",
      id: "engineHorsePower",
      name: "engineHorsePower",
      label: "Engine Horse Power",
      placeholder: "Enter horse power",
    },
    {
      type: "combobox",
      id: "bodyType",
      name: "bodyType",
      label: "Body Type",
      comboBoxData: bodyTypes,
      required: true,
    },
    {
      type: "text",
      id: "bodyColor",
      name: "bodyColor",
      label: "Body Color",
      placeholder: "Enter body color",
      required: true,
    },
    {
      type: "text",
      id: "mileage",
      name: "mileage",
      label: "Mileage",
      placeholder: "Enter vehicle mileage",
      required: true,
    },
    {
      type: "text",
      id: "wheelBase",
      name: "wheelBase",
      label: "Wheel Base",
      placeholder: "Enter wheel base",
    },
    {
      type: "select",
      id: "condition",
      name: "condition",
      label: "Condition",
      options: [
        { value: "local", label: "Local Used" },
        { value: "foreign", label: "Foreign Used" },
        { value: "brandNew", label: "Brand New" },
      ],
      required: true,
    },
    {
      type: "text",
      id: "chasis",
      name: "chasis",
      label: "Chasis",
      placeholder: "Enter chasis number",
      required: true,
    },
    {
      type: "text",
      id: "driveWheel",
      name: "driveWheel",
      label: "Drive Wheel",
      placeholder: "Enter drive wheel",
    },
    {
      type: "combobox",
      id: "location",
      name: "location",
      label: "Location",
      comboBoxData: locations,
    },
  ];

  return {
    addLocationConfigs,
    addFacilityConfigs,
    addFacilityTypeConfigs,
    addDviTypeConfigs,
    addDviCategoryConfigs,
    addCategoryConfigs,
    addVehicleConfigs,
  };
};

export default AddDataConfigs;
