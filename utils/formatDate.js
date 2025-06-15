export function formatDate (dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return "N/A"; // Return "N/A" if the date is invalid
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};