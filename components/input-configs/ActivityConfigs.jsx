export const adminUserConfigs = [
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
      ],
      required: true,
    },
    {
        type: "select",
        id: "facility",
        name: "facility",
        label: "Facility",
        options: [
          { value: "01", label: "Facility 1" },
          { value: "02", label: "Facility 2" },
          { value: "03", label: "Facility 3" },
        ],
        required: true,
      },
  ];
