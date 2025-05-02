export const fetchOrganizationId = async () => {
  const data = localStorage.getItem("userData");
  const userData = JSON.parse(data);
  const organizationId = userData?.organizationId;

  if (!organizationId) {
    throw new Error("Organization ID is not available in local storage.");
  }

  return organizationId
};
