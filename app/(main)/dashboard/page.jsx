"use client";
import { useState, useEffect } from "react";
import ExportReport from "@/components/dashboard-comps/ExportReport";
import { HiFilter } from "react-icons/hi";
import { IoCloseCircleSharp } from "react-icons/io5";
import { PiExportFill } from "react-icons/pi";
import UsersComboBox from "@/components/UsersComboBox";

import {
  Pie,
  PieChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
  Legend,
  Line,
  LineChart,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FaCaretDown, FaCaretUp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, getDoc, setDoc } from "firebase/firestore";
import { fetchScores } from "@/lib/fetchScores";
import { fetchIssuesByStatus } from "@/lib/fetchIssuesStatus";
import { fetchIssueCounts } from "@/lib/fetchIssueCounts";
import { fetchInspectionStats } from "@/lib/fetchInspectionStats";
import { fetchFacilities } from "@/lib/fetchFacilities";
import CustomIcons from "@/components/CustomIcons";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { DateRangePicker } from "@/components/DateRangePicker";
import { fetchFacilityTypes } from "@/lib/fetchFacilityTypes";
import { fetchLocations } from "@/lib/fetchLocations";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

const lineChartConfig = {
  resolved: {
    label: "Resolved",
    color: "hsl(var(--chart-1))",
  },
  pending: {
    label: "Pending",
    color: "hsl(var(--chart-2))",
  },
};

let itemsDropdown = [];

const Page = () => {
  const [facilities, setFacilities] = useState([]);
  const [locations, setLocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState([]);
  const [issues, setIssues] = useState([]);
  const [inspectionScores, setInspectionScores] = useState([]);
  const [pieChartData, setPieChartData] = useState([]);
  const [barChartData, setBarChartData] = useState([]);
  const [lineChartData, setLineChartData] = useState([]);
  const [selectedValues, setSelectedValues] = useState(
    itemsDropdown.map(() => "")
  );
  const [pieChartConfig, setPieChartConfig] = useState({});
  const [facilityTypes, setFacilityTypes] = useState([]);
  const [facilityTypeOptions, setFacilityTypeOptions] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("monthly");
  const [activePeriod, setActivePeriod] = useState("monthly");
  const [overallQualityScore, setOverallQualityScore] = useState(0);
  const [previousOverallQualityScore, setPreviousOverallQualityScore] =
    useState(0);
  const [percentageChange, setPercentageChange] = useState("0%");
  const [userId, setUserId] = useState("");
  const [selectedFacility, setSelectedFacility] = useState(""); // Track selected facility
  const [selectedFacilityType, setSelectedFacilityType] = useState(""); // Track selected facility type
  const [selectedLocation, setSelectedLocation] = useState(""); // Track selected location
  const [selectedDateRange, setSelectedDateRange] = useState({
    from: null,
    to: null,
  });
  const [activePanel, setActivePanel] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    facility: "", // Array of facility IDs
    facilityType: "", // Array of facility type values
    location: "", // Array of location values
    dateRange: { from: null, to: null },
    period: "monthly",
  });

  // const applyFilters = (data) => {
  //   if (!data) return [];

  //   return data.filter((item) => {
  //     const facilityId = item.facility?.id;
  //     const facilityValue = item.facility?.value;
  //     const facilityLocation = facilities.find(
  //       (facility) =>
  //         facility.id === facilityValue || facility.id === facilityId
  //     );

  //     // Add location to facility object
  //     item = {
  //       ...item,
  //       location: facilityLocation ? facilityLocation.location : "",
  //     };

  //     // Facility filter - check if any selected facility matches
  //     if (filters.facilities.length > 0) {
  //       const facilityMatch = filters.facilities.some(
  //         (selectedFacility) =>
  //           facilityValue === selectedFacility ||
  //           facilityId === selectedFacility
  //       );
  //       if (!facilityMatch) return false;
  //     }

  //     // Facility type filter - check if any selected type matches
  //     if (filters.facilityTypes.length > 0) {
  //       if (!filters.facilityTypes.includes(item.type)) {
  //         return false;
  //       }
  //     }

  //     // Location filter - check if any selected location matches
  //     if (filters.location.length > 0) {
  //       if (!filters.location.includes(item.location)) {
  //         return false;
  //       }
  //     }

  //     // Date range filter (unchanged)
  //     if (filters.dateRange.from || filters.dateRange.to) {
  //       let itemDate;

  //       if (item.schedule) {
  //         itemDate = new Date(item.schedule);
  //       } else if (item.createdAt?.seconds) {
  //         itemDate = new Date(item.createdAt.seconds * 1000);
  //       } else if (item.date) {
  //         itemDate = new Date(item.date);
  //       } else if (item.createdAt) {
  //         itemDate = new Date(item.createdAt);
  //       }

  //       if (!itemDate) return false;

  //       const fromDate = filters.dateRange.from
  //         ? new Date(filters.dateRange.from)
  //         : null;
  //       const toDate = filters.dateRange.to
  //         ? new Date(filters.dateRange.to)
  //         : null;

  //       if (toDate) {
  //         toDate.setHours(23, 59, 59, 999);
  //       }

  //       if (fromDate && itemDate < fromDate) {
  //         return false;
  //       }
  //       if (toDate && itemDate > toDate) {
  //         return false;
  //       }
  //     }

  //     return true;
  //   });
  // };

  const applyFilters = (data) => {
    if (!data) return [];

    return data.filter((item) => {
      const facilityId = item.facility?.id;
      const facilityValue = item.facility?.value;
      const facilityLocation = facilities.find(
        (facility) => facility.id === facilityValue || facility.id === facilityId
      );

      // Add location to facility object
      item = {
        ...item,
        location: facilityLocation ? facilityLocation.location : "",
      };

      // Facility filter
      if (filters.facility) {
        if (facilityValue !== filters.facility && facilityId !== filters.facility) {
          return false;
        }
      }

      // Facility type filter
      if (filters.facilityType && item.type !== filters.facilityType) {
        return false;
      }

      // Location filter
      if (filters.location && item.location !== filters.location) {
        return false;
      }

      // Date range filter
      if (filters.dateRange.from || filters.dateRange.to) {
        let itemDate;

        // Determine which date field to use based on data type
        if (item.schedule) {
          itemDate = new Date(item.schedule);
        } else if (item.createdAt?.seconds) {
          // Handle Firestore timestamp
          itemDate = new Date(item.createdAt.seconds * 1000);
        } else if (item.date) {
          itemDate = new Date(item.date);
        } else if (item.createdAt) {
          itemDate = new Date(item.createdAt);
        }

        if (!itemDate) return false; // Skip if no valid date found

        // Convert filter dates
        const fromDate = filters.dateRange.from ? new Date(filters.dateRange.from) : null;
        const toDate = filters.dateRange.to ? new Date(filters.dateRange.to) : null;

        // Apply time adjustments to include entire day
        if (toDate) {
          toDate.setHours(23, 59, 59, 999);
        }

        // Check date range
        if (fromDate && itemDate < fromDate) {
          return false;
        }
        if (toDate && itemDate > toDate) {
          return false;
        }
      }

      return true;
    });
  };

  const toggleFilters = () =>
    setActivePanel(activePanel === "filters" ? null : "filters");
  const toggleExport = () =>
    setActivePanel(activePanel === "export" ? null : "export");
  const closePanel = () => setActivePanel(null);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);

        const currentFilters = {
          facility: selectedFacility,
          facilityType: selectedFacilityType,
          location: selectedLocation,
          dateRange: selectedDateRange,
          period: activePeriod,
        };

        const [
          inspectionStats,
          issueCounts,
          scores,
          issuesByStatus,
          facilitiesData,
          facilityTypesData,
          locationsData,
        ] = await Promise.all([
          fetchInspectionStats(currentFilters.period, currentFilters.dateRange), // Pass dateRange here
          fetchIssueCounts(currentFilters),
          fetchScores(currentFilters),
          fetchIssuesByStatus(currentFilters),
          fetchFacilities(),
          fetchFacilityTypes(),
          fetchLocations(),
        ]);

        // Update state with all fetched data
        setFacilityTypes(inspectionStats.facilityTypeAverages);
        setOverallQualityScore(inspectionStats.overallQualityScore);
        setPreviousOverallQualityScore(
          inspectionStats.previousOverallQualityScore
        );
        setPercentageChange(inspectionStats.percentageChange);
        setPieChartData(issueCounts);
        setBarChartData(scores);
        setLineChartData(issuesByStatus);
        setFacilities(facilitiesData);
        setFacilityTypeOptions(facilityTypesData);
        setLocations(locationsData);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [
    activePeriod,
    selectedFacility,
    selectedFacilityType,
    selectedLocation,
    selectedDateRange,
  ]);
  setFilters
  const handleFacilityChange = (value) => {
    setSelectedFacility(value);
    setFilters((prev) => ({ ...prev, facility: value }));
  };

  const handleFacilityTypeChange = (value) => {
    setSelectedFacilityType(value);
    setFilters((prev) => ({ ...prev, facilityType: value }));
  };

  const handleLocationChange = (value) => {
    const locationName = locations.find((l) => l.id === value);
    setFilters((prev) => ({ ...prev, location: locationName.address }));
    setSelectedLocation(locationName.address);
  };

  // const handleFacilityChange = (values) => {
  //   setFilters((prev) => ({ ...prev, facilities: values }));
  // };

  // const handleFacilityTypeChange = (values) => {
  //   setFilters((prev) => ({ ...prev, facilityTypes: values }));
  // };

  // const handleLocationChange = (value) => {
  //   // const selectedLocations = locations.filter((l) => values.includes(l.id));
  //   // const selectedAddresses = selectedLocations.map((l) => l.address);
  //   setFilters((prev) => ({ ...prev, locations: value }));
  //   // setSelectedLocation(selectedAddresses);
  // };
  

  const handleDateRangeChange = (range) => {
    setSelectedDateRange(range);
    setFilters((prev) => ({
      ...prev,
      dateRange: {
        from: range.from ? new Date(range.from) : null,
        to: range.to ? new Date(range.to) : null,
      },
    }));
  };

  const handlePeriodChange = async (period) => {
    setActivePeriod(period);
    try {
      const stats = await fetchInspectionStats(period, selectedDateRange); // Pass selectedDateRange
      setFacilityTypes(stats.facilityTypeAverages);
      setOverallQualityScore(stats.overallQualityScore);
      setPreviousOverallQualityScore(stats.previousOverallQualityScore);
      setPercentageChange(stats.percentageChange);
    } catch (error) {
      console.error("Error changing period:", error);
      toast.error("Failed to update period filter");
    }
  };

  useEffect(() => {
    const fetchFacilitiesData = async () => {
      try {
        const data = await fetchFacilities();
        setFacilities(data);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchLocationsData = async () => {
      try {
        const data = await fetchLocations();
        setLocations(data);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchFacilitiesTypeData = async () => {
      try {
        const data = await fetchFacilityTypes();
        setFacilityTypeOptions(data);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFacilitiesData();
    fetchFacilitiesTypeData();
    fetchLocationsData();
  }, []);

  const mappedFacilities = facilities.map((facility) => ({
    value: facility.id,
    name: facility.facilityName,
  }));

  const mappedFacilityTypes = facilityTypeOptions.map((facility) => ({
    value: facility.value,
    name: facility.typeName,
  }));

  const seenNames = new Set();
  const mappedLocations = locations
    .map((location) => ({
      value: location.id,
      name: location.address,
    }))
    .filter(({ name }) => {
      if (seenNames.has(name)) {
        return false; // Skip duplicates
      }
      seenNames.add(name);
      return true; // Include unique names
    });

  itemsDropdown = [
    {
      value: "All Facilities",
      label: "All Facilities",
      options: mappedFacilities,
    },
    {
      value: "Select Facility Type",
      label: "Facility Type",
      options: mappedFacilityTypes,
    },
    {
      value: "Select Location",
      label: "Location",
      options: mappedLocations,
    },
  ];

  useEffect(() => {
    const fetchInspections = async () => {
      try {
        const orgId = await fetchOrganizationId();
        const inspectionsCollection = collection(db, "inspections");
        const inspectionsSnapshot = await getDocs(inspectionsCollection);
        const inspectionsList = inspectionsSnapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((issue) => issue.organizationId === orgId);
        setInspections(inspectionsList);
      } catch (error) {
        console.error("Error fetching inspections:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchIssues = async () => {
      try {
        const orgId = await fetchOrganizationId();
        const issuesCollection = collection(db, "issues");
        const issuesSnapshot = await getDocs(issuesCollection);
        const issuesList = issuesSnapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((issue) => issue.organizationId === orgId);
        setIssues(issuesList);
      } catch (error) {
        console.error("Error fetching inspections:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchInspectionScores = async () => {
      try {
        const scoresCollection = collection(db, "completed-inspection");
        const scoresSnapshot = await getDocs(scoresCollection);
        const scoresList = scoresSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setInspectionScores(scoresList); // Store scores in state
      } catch (error) {
        console.error("Error fetching inspection scores:", error);
      }
    };

    fetchIssues();
    fetchInspections();
    fetchInspectionScores(); // Call the new function
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const filters = {
        facility: selectedFacility,
        facilityType: selectedFacilityType,
        location: selectedLocation,
        dateRange: selectedDateRange,
      };

      const issueCounts = await fetchIssueCounts(filters);
      const scores = await fetchScores(filters);
      const issuesByStatus = await fetchIssuesByStatus(filters);

      setPieChartData(issueCounts);
      setBarChartData(scores);
      setLineChartData(issuesByStatus);
    };

    fetchData();
  }, [
    selectedFacility,
    selectedFacilityType,
    selectedLocation,
    selectedDateRange,
  ]);

  const barChartConfig = {
    fail: {
      label: "Fail",
      color: "#F9C4D2",
    },
    pass: {
      label: "Pass",
      color: "#D22779",
    },
  };

  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#A4DE6C",
    "#D0ED57",
    "#8884D8",
    "#82CA9D",
  ];

  const scoreChartData = barChartData;
  const issuesChartData = lineChartData;
  const combinedData = inspections.map((inspection) => {
    const scoreData = inspectionScores.find(
      (score) => score.inspectionId === inspection.id
    );
    const facility = facilities.find(
      (facility) => facility.facilityName === inspection.facility.name
    );
    const location = locations.find(
      (location) => location.address === facility?.location
    );
    return {
      ...inspection,
      score: scoreData ? scoreData.score : "N/A",
      facility: {
        id: facility ? facility.id : "",
        name: facility ? facility.facilityName : "",
        type: facility ? facility.type : "",
        location: location ? location.id : "",
      },
    };
  });

  const handleSelectChange = (index, value) => {
    const newSelectedValues = [...selectedValues];
    newSelectedValues[index] = value;
    setSelectedValues(newSelectedValues);
  };

  const handleReset = () => {
    setSelectedFacility("");
    setSelectedFacilityType("");
    setSelectedLocation("");
    setSelectedDateRange({ from: null, to: null });
    setFilters({
      facilities: [],
      facilityTypes: [],
      locations: [],
      dateRange: { from: null, to: null },
      period: "monthly",
    });
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const tableConfigs = {
    inspections: [
      { key: "serialNumber", label: "Inspection ID" },
      { key: "assignee", label: "Assignee" },
      { key: "facility", label: "Facility" },
      { key: "schedule", label: "Date" },
      { key: "status", label: "Report Status" },
      { key: "score", label: "Score" },
    ],
    issueResolution: [
      { key: "serialNumber", label: "Issue ID" },
      { key: "facility", label: "Facility" },
      { key: "status", label: "Status" },
    ],
  };

  const tableModalConfigs = {
    inspectionsFields: {
      title: "name.name",
      id: "serialNumber",
      dataFields: [
        { key: "assignee", label: "Assignee" },
        { key: "facility", label: "Facility" },
        { key: "schedule", label: "Date" },
        { key: "status", label: "Report Status" },
      ],
    },
    inspectionsResolutionFields: {
      title: "name.name",
      id: "serialNumber",
      dataFields: [
        { key: "facility", label: "Facility" },
        { key: "status", label: "Report Status" },
      ],
    },
  };

  const filteredData = {
    inspections: applyFilters(combinedData).filter(
      (inspection) =>
        inspection.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.name?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        inspection.assignee?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        inspection.facility?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        inspection.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.schedule?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    issues: applyFilters(issues).filter(
      (issue) =>
        issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.facility?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.location?.address
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        issue.createdAt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.status?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <p className="text-3xl font-semibold leading-6 text-gray-900">
            Dashboard
          </p>
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center gap-2 md:justify-end">
            <Button
              variant="outline"
              className="flex gap-2 text-[#3B525E] text-sm rounded-lg"
              onClick={toggleExport}
            >
              <span className="flex gap-2 justify-center items-center">
                <PiExportFill className="size-6 text-[#D22779]" />{" "}
                <span>Export Data</span>
              </span>
            </Button>

            <Button
              variant="outline"
              className="flex gap-2 text-[#3B525E] rounded-lg text-sm"
              onClick={toggleFilters}
            >
              <span className="flex gap-2 justify-center items-center">
                <HiFilter className="size-6 text-[#D22779]" />{" "}
                <span>Filter</span>
              </span>
            </Button>

            <Select
              value={activePeriod}
              onValueChange={handlePeriodChange}
              defaultValue="monthly"
            >
              <SelectTrigger className="flex w-auto h-9 bg-[#D22779] border-none text-white text-sm">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                <SelectItem value="daily">Today</SelectItem>
                <SelectItem value="weekly">This Week</SelectItem>
                <SelectItem value="monthly">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {activePanel === "export" && (
        <ExportReport
          combinedData={combinedData}
          issues={issues}
          mappedFacilities={mappedFacilities}
          mappedFacilityTypes={mappedFacilityTypes}
          mappedLocations={mappedLocations}
          overallQualityScore={overallQualityScore}
          closePanel={closePanel}
        />
      )}

      {activePanel === "filters" && (
        <div>
          <p className="font-semibold text-lg">Filter</p>

          <div className="flex flex-wrap gap-2 mt-4 items-center">
            {/* Facility Filter */}
            <div>
              <Select
                value={selectedFacility}
                onValueChange={handleFacilityChange}
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="All Facilities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Facility</SelectLabel>
                    {mappedFacilities.map((facility, index) => (
                      <SelectItem value={facility.value} key={index}>
                        {facility.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              {/* <UsersComboBox
                comboBoxData={mappedFacilities.map((facility) => ({
                  name: facility.name,
                  value: facility.value,
                }))}
                value={filters.facilities}
                onSelect={handleFacilityChange}
                multiple
              /> */}
            </div>

            {/* Facility Type Filter */}
            <div>
              <Select
                value={selectedFacilityType}
                onValueChange={handleFacilityTypeChange}
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Select Facility Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Facility Type</SelectLabel>
                    {mappedFacilityTypes.map((type, index) => (
                      <SelectItem value={type.value} key={index}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              {/* <UsersComboBox
                comboBoxData={mappedFacilityTypes.map((type) => ({
                  name: type.name,
                  value: type.value,
                }))}
                value={filters.facilityTypes}
                onSelect={handleFacilityTypeChange}
                multiple
              /> */}
            </div>

            {/* Location Filter */}
            <div>
              <Select
                value={selectedLocation}
                onValueChange={handleLocationChange}
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Select Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Location</SelectLabel>
                    {mappedLocations.map((location, index) => (
                      <SelectItem value={location.value} key={index}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {/* <UsersComboBox
                comboBoxData={mappedLocations.map((location) => ({
                  name: location.name,
                  value: location.value,
                }))}
                value={filters.locations}
                onSelect={handleLocationChange}
                multiple
              /> */}
            </div>

            {/* Date Range Picker */}
            <div>
              <DateRangePicker
                value={selectedDateRange}
                onDateRangeChange={handleDateRangeChange}
              />
            </div>

            {/* Reset Button */}
            <div className="md:col-span-1 md:mt-0">
              <button
                className="bg-[#0063B2] h-12 text-white py-2 px-4 rounded w-full"
                onClick={handleReset}
              >
                Clear Filter
              </button>
            </div>

            {/* Close Filter */}
            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12"
              onClick={closePanel}
            >
              <IoCloseCircleSharp className="size-6 text-[#D22779]" />
            </Button>
          </div>
        </div>
      )}

      <div className="border rounded-xl bg-white">
        <div className="grid mt-8 px-4">
          <div className="grid grid-cols-1 gap-4 justify-between">
            <div className="grid">
              <p className="text-xl font-semibold leading-6 text-gray-900">
                Facility performance
              </p>
              <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                An overview of the average inspection scores across all facility
                types.
              </p>
            </div>
          </div>
        </div>

        <div className="my-4">
          <div className="border-y text-center">
            <p className="p-4 px-6 capitalize">Overall Quality Score</p>
            <div className="flex justify-center font-bold text-6xl pb-4 gap-2">
              {overallQualityScore}%{" "}
              <span>
                <Badge
                  className={`${
                    parseFloat(overallQualityScore) >
                    parseFloat(previousOverallQualityScore)
                      ? "bg-[#E0F6E9] text-[#01B348]" // Green
                      : "bg-[#F9E5E5] text-[#D22727]" // Red
                  } py-1 font-normal shadow-none`}
                >
                  {parseFloat(overallQualityScore) >
                  parseFloat(previousOverallQualityScore) ? (
                    <FaCaretUp />
                  ) : (
                    <FaCaretDown />
                  )}{" "}
                  {percentageChange} from last month
                </Badge>
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
          {facilityTypes.map((facilityType, index) => (
            <div
              className={`${index > 0 ? "border-l" : ""} ${
                index === facilityTypes.length - 1 && index > 0
                  ? "border-l"
                  : ""
              }`}
              key={index}
            >
              <p className="p-4 px-6 border-b capitalize">
                {facilityType.facilityType}
              </p>
              <div className="flex flex-col gap-2 pt-6 p-4">
                <p className="font-bold text-5xl">
                  {facilityType.averageScore}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 md:gap-4 mt-4">
        <div className="col-span-2 border rounded-lg bg-white">
          <div className="border-b p-4 mb-4">
            <p className="font-bold text-xl">Issue Overview</p>
            <p className="text-sm">
              Total number of issues per inspection category.
            </p>
          </div>

          <div>
            <Card className="flex flex-col shadow-none border-none rounded-none">
              <CardHeader className="items-center pb-0"></CardHeader>
              <CardContent className="flex-1 pb-0">
                <ChartContainer config={pieChartConfig}>
                  <BarChart
                    id="bar-chart"
                    layout="vertical"
                    data={pieChartData}
                    margin={{ left: 20 }}
                  >
                    <CartesianGrid horizontal={true} vertical={false} />
                    <XAxis type="number" />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={50}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip
                      cursor={{ fill: "rgba(0, 0, 0, 0.1)" }}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Legend />
                    <Bar dataKey="value" nameKey="label" radius={[4, 4, 4, 4]}>
                      {pieChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="col-span-3 border rounded-lg bg-white">
          <div className="border-b p-4 mb-4">
            <p className="font-bold text-xl">Inspection Performance</p>
            <p className="text-sm">
              Summary of inspection outcomes by pass or fail rates..
            </p>
          </div>

          <div>
            <Card className="shadow-none border-none rounded-none">
              <CardContent>
                <ChartContainer config={barChartConfig}>
                  <BarChart accessibilityLayer data={scoreChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                      tickFormatter={(value) => value.slice(0, 40)}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent indicator="dashed" />}
                    />
                    <Legend />
                    <Bar dataKey="pass" fill="var(--color-pass)" radius={4} />
                    <Bar dataKey="fail" fill="var(--color-fail)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 md:gap-4 mt-4">
        <div className="col-span-2 border rounded-lg bg-white">
          <div className="border-b p-4 mb-4">
            <p className="font-bold text-xl">Issue Status</p>
            <p className="text-sm">Compare resolved vs pending issues.</p>
          </div>

          <div>
            <Card className="shadow-none border-none rounded-none">
              <CardContent>
                <ChartContainer config={lineChartConfig}>
                  <LineChart
                    id="line-chart"
                    accessibilityLayer
                    data={issuesChartData}
                    margin={{
                      left: 12,
                      right: 12,
                    }}
                  >
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={(value) => value.slice(0, 3)}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent />}
                    />
                    <Legend />
                    <Line
                      dataKey="resolved"
                      type="monotone"
                      stroke="var(--color-resolved)"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      dataKey="pending"
                      type="monotone"
                      stroke="var(--color-pending)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="col-span-3 rounded-lg bg-white">
          <div className="border rounded-t-lg p-4 mb-4">
            <p className="font-bold text-xl">Issue Resolution</p>
            <p className="text-sm">
              Overview of unresolved issues identified across inspections
            </p>
          </div>

          <div>
            {loading ? (
              <Skeleton className="w-full h-[400px] rounded" />
            ) : (
              <TableComponent
                dataHead={tableConfigs.issueResolution}
                dataRows={filteredData.issues}
                dataFields={tableModalConfigs.inspectionsResolutionFields}
                emptyStatusIcon=""
                emptyStatusTitle="You haven’t assigned issues"
                emptyStatusDescription="All assigned issues are found and managed here."
                isSingleFacility={true}
                itemsPerPage={5}
              />
            )}
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 border pt-4 rounded-lg mt-4 overflow-auto bg-white">
        <div className="flex justify-between mb-4 px-4">
          <div className="">
            <p className="font-bold text-xl">Inspections summary</p>
            <p className="text-sm">
              At-a-glance breakdown of completed inspections.
            </p>
          </div>
          <div className="relative flex-col gap-2 md:grow-0">
            <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by ID, facility, type, status"
              className="w-full text-sm rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
              onChange={handleSearchChange}
            />
          </div>
        </div>
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.inspections}
            dataRows={filteredData.inspections}
            dataFields={tableModalConfigs.inspectionsFields}
            emptyStatusIcon=""
            emptyStatusTitle="You haven't created inspections"
            emptyStatusDescription="All inspections you create can be seen and managed here."
            isSingleFacility={true}
            itemsPerPage={5}
          />
        )}
      </div>
    </section>
  );
};

export default Page;
