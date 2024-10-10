export const addLocationConfigs = [
  {
    type: "text",
    id: "country",
    name: "country",
    label: "Country",
    placeholder: "Nigeria",
  },
  {
    type: "select",
    id: "state",
    name: "state",
    label: "State",
    options: [
      { value: "admin", label: "Admin" },
      { value: "supervisor", label: "Supervisor" },
      { value: "inspector", label: "Inspector" },
    ],
    required: true,
  },
  {
    type: "text",
    id: "address",
    name: "address",
    label: "Address",
    placeholder: "Input our address",
    required: true,
  },
];

export const addFacilityConfigs = [
  {
    type: "text",
    id: "facility-name",
    name: "facility-name",
    label: "Facility Name",
    placeholder: "Nigeria",
  },
  {
    type: "select",
    id: "type",
    name: "type",
    label: "Type",
    options: [
      { value: "admin", label: "Admin" },
      { value: "supervisor", label: "Supervisor" },
      { value: "inspector", label: "Inspector" },
    ],
    required: true,
  },
  {
    type: "select",
    id: "location",
    name: "location",
    label: "Location",
    options: [
      { value: "kano", label: "Kano" },
      { value: "lagos", label: "Lagos" },
      { value: "oyo", label: "Oyo" },
    ],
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
