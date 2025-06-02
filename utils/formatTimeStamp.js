const convertTimestampToISO = (timestamp) => {
  if (!timestamp) return null;

  // Convert Firestore timestamp to JavaScript Date object
  const date = new Date(timestamp.seconds * 1000 + timestamp.nanoseconds / 1e6);

  // Convert to ISO string
  return date.toISOString().split('T')[0];;
};

export default convertTimestampToISO
