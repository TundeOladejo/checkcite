const getUniqueObjectsWithCount = (arr, groupByProperty) => {
  // Use reduce to group by the specified property and count occurrences
  const grouped = arr.reduce((acc, item) => {
      const key = item[groupByProperty]; // Get the value of the property to group by
      if (!acc[key]) {
          acc[key] = { [groupByProperty]: key, noOfInspections: 0 }; // Initialize if not exists
      }
      acc[key].noOfInspections += 1; // Increment the count
      return acc;
  }, {});

  // Convert the grouped object back into an array
  return Object.values(grouped);
}

export default getUniqueObjectsWithCount;