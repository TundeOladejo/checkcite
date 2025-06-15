export const fetchOrganizationId = async () => {
  const userData = JSON.parse(localStorage.getItem("userData"));
  const organizationId = await userData?.organizationId;

  if (!organizationId) {
    throw new Error("Organization ID is not available in local storage.");
  }

  return organizationId
};
