const convertTimestampToISO = (timestamp) => {
  if (!timestamp) return "N/A";

  // For Firestore Timestamp objects
  if (typeof timestamp.toDate === "function") {
    return timestamp.toDate().toISOString();
  }

  // If it's a JS Date object or string already
  try {
    return new Date(timestamp).toISOString().split('T')[0];
  } catch {
    return "N/A";
  }
};

export default convertTimestampToISO
