"use client";
import { useState, useEffect } from "react";

import {
  Pie,
  PieChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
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
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoAdd } from "react-icons/io5";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { fetchScores } from "@/lib/fetchScores";
import { fetchIssuesByStatus } from "@/lib/fetchIssuesStatus";
import { fetchIssueCounts } from "@/lib/fetchIssueCounts";
import { fetchInspectionStats } from "@/lib/fetchInspectionStats";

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

const facilityTypes = [
  { name: "Branch", percentage: "0%", difference: "" },
  { name: "Charge Station", percentage: "0%", difference: "" },
  { name: "Swap Station", percentage: "72%", difference: "" },
  { name: "Head Office", percentage: "0%", difference: "" },
  { name: "Cafe One", percentage: "0%", difference: "" },
];

const itemsDropdown = [
  {
    value: "All Facilities",
    label: "Facilities",
    options: [
      { value: "1", name: "Facility 1" },
      { value: "2", name: "Facility 2" },
      { value: "3", name: "Facility 3" },
      { value: "4", name: "Facility 4" },
      { value: "5", name: "Facility 5" },
    ],
  },
  {
    value: "Select Facility Type",
    label: "Facility",
    options: [
      { value: "1", name: "Facility 1" },
      { value: "2", name: "Facility 2" },
      { value: "3", name: "Facility 3" },
      { value: "4", name: "Facility 4" },
      { value: "5", name: "Facility 5" },
    ],
  },
  {
    value: "Select Location",
    label: "Location",
    options: [
      { value: "1", name: "Facility 1" },
      { value: "2", name: "Facility 2" },
      { value: "3", name: "Facility 3" },
    ],
  },
  {
    value: "14 Oct 2024 - 19 Oct 2024",
    label: "Location",
    options: [
      { value: "1", name: "Facility 1" },
      { value: "2", name: "Facility 2" },
      { value: "3", name: "Facility 3" },
    ],
  },
];

const Page = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState([]);
  const [issues, setIssues] = useState([]);
  const [inspectionScores, setInspectionScores] = useState([]);
  const [pieChartData, setPieChartData] = useState([]);
  const [barChartData, setBarChartData] = useState([]);
  const [lineChartData, setLineChartData] = useState([]);
  const [selectedValues, setSelectedValues] = useState(
    itemsDropdown.map(() => "") // Initialize with empty strings or default values
  );
  const [pieChartConfig, setPieChartConfig] = useState({});
  const [facilityTypes, setFacilityTypes] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("monthly");

  useEffect(() => {
    // Fetch data on component mount or when the period changes
    const getData = async () => {
      try {
        const {
          dailyAverages,
          weeklyAverages,
          monthlyAverages,
          monthlyChanges,
          facilityTypeAverages,
        } = await fetchInspectionStats();

        // Ensure facilityTypeAverages is valid
        if (facilityTypeAverages) {
          const mappedData = Object.entries(facilityTypeAverages).map(
            ([key, value]) => ({
              name: value.facilityType,
              percentage: value.averageScore
                ? `${value.averageScore}%`
                : "0%",
            })
          );
          console.log("mappedData", mappedData)
          setFacilityTypes(mappedData);
        } else {
          console.warn("No facilityTypeAverages found.");
          setFacilityTypes([]);
        }
      } catch (error) {
        console.error("Error fetching facility performance data:", error);
      }
    };

    getData();
  }, [selectedPeriod]);

  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
  };

  useEffect(() => {
    const fetchIssuesByStatusData = async () => {
      try {
        const data = await fetchIssuesByStatus();
        setLineChartData(data);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchIssuesByStatusData();
  }, []);

  useEffect(() => {
    const fetchIssueCountsData = async () => {
      try {
        const data = await fetchIssueCounts(); // Get the data from fetchIssueCounts
        setPieChartData(data); // Set pie chart data directly from fetched data

        const dynamicConfig = data.reduce((config, item, index) => {
          const color = `hsl(${data.fill})`; // Dynamic color for each category
          config[item.label.toLowerCase().replace(/\s+/g, "")] = {
            label: item.label,
            fill: color,
          };
          return config;
        }, {});

        setPieChartConfig(dynamicConfig); // Set the chart configuration with dynamic colors
      } catch (error) {
        console.error("Error fetching issue counts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchIssueCountsData();
  }, []);

  useEffect(() => {
    const fetchScoreData = async () => {
      try {
        const data = await fetchScores();
        setBarChartData(data);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchScoreData();
  }, []);

  useEffect(() => {
    const fetchInspections = async () => {
      try {
        const inspectionsCollection = collection(db, "inspections");
        const inspectionsSnapshot = await getDocs(inspectionsCollection);
        const inspectionsList = inspectionsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setInspections(inspectionsList);
      } catch (error) {
        console.error("Error fetching inspections:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchIssues = async () => {
      try {
        const issuesCollection = collection(db, "issues");
        const issuesSnapshot = await getDocs(issuesCollection);
        const issuesList = issuesSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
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

  const barChartConfig = {
    fail: {
      label: "Fail",
      color: "#F2F2F2",
    },
    pass: {
      label: "Pass",
      color: "#D22779",
    },
  };

  const scoreChartData = barChartData;
  const issuesChartData = lineChartData;

  const combinedData = inspections.map((inspection) => {
    const scoreData = inspectionScores.find(
      (score) => score.inspectionId === inspection.id
    ); // Match score with inspection
    return {
      ...inspection,
      score: scoreData ? scoreData.score : "N/A", // Use N/A if score not found
    };
  });

  const handleSelectChange = (index, value) => {
    const newSelectedValues = [...selectedValues];
    newSelectedValues[index] = value;
    setSelectedValues(newSelectedValues);
  };

  const handleReset = () => {
    setSelectedValues(itemsDropdown.map(() => "")); // Reset to empty strings or initial values
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);

  const tableConfigs = {
    inspections: [
      { key: "id", label: "Inspection ID" },
      { key: "assignee", label: "Assignee" },
      { key: "facility", label: "Facility" },
      { key: "schedule", label: "Date" },
      { key: "status", label: "Report Status" },
      { key: "score", label: "Score" },
    ],
    issueResolution: [
      { key: "id", label: "Issue ID" },
      { key: "facility", label: "Facility" },
      { key: "status", label: "Status" },
    ],
  };

  const tableModalConfigs = {
    inspectionsFields: {
      title: "name.name",
      id: "id",
      dataFields: [
        { key: "assignee", label: "Assignee" },
        { key: "facility", label: "Facility" },
        { key: "schedule", label: "Date" },
        { key: "status", label: "Report Status" },
      ],
    },
    inspectionsResolutionFields: {
      title: "name.name",
      id: "id",
      dataFields: [
        { key: "facility", label: "Facility" },
        { key: "status", label: "Report Status" },
      ],
    },
  };

  const filteredData = {
    inspections: combinedData.filter(
      (inspection) =>
        inspection.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.name?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) || // Assuming name is nested
        inspection.assignee?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) || // Check assignee name
        inspection.facility?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) || // Check facility name
        inspection.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inspection.schedule?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };
  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Dashboard
          </p>
          <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
            Monitor inspection results, issue resolutions, and track operational
            health at a glance
          </p>
        </div>

        <div className="">
          <div className="flex justify-between md:justify-end gap-4">
            <div className="flex justify-between md:justify-end gap-4">
              <Button
                asChild
                variant="outline"
                className="border-[#D22779] text-[#D22779]"
                size="xl"
              >
                <span>
                  <IoAdd className="h-5 w-5" /> Export Data
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="border rounded-md">
        <div className="grid mt-8 px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 justify-between">
            <div className="grid col-span-1">
              <p className="text-xl font-semibold leading-6 text-gray-900">
                Facility performance
              </p>
              <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                An overview of the average inspection scores across all facility
                types.
              </p>
            </div>
            <div className="grid col-span-1 gap-4">
              <div className="flex gap-2 md:justify-end">
                <Button
                  variant="outline"
                  className="text-sm"
                  onClick={() => handlePeriodChange("daily")}
                >
                  Today
                </Button>
                <Button
                  variant="outline"
                  className="text-sm"
                  onClick={() => handlePeriodChange("weekly")}
                >
                  This Week
                </Button>
                <Button
                  variant="secondary"
                  className="text-sm bg-[#D22779] text-white hover:text-[#D22779]"
                  onClick={() => handlePeriodChange("monthly")}
                >
                  This Month
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 mt-10">
          {facilityTypes.map((facilityType, index) => (
            <div
              className={`${index > 0 ? "border-l" : ""} ${
                index === facilityTypes.length - 1 ? "border-l" : ""
              }`}
              key={index}
            >
              <p className="p-4 px-6 border-b capitalize">{facilityType.name}</p>
              <div className="flex flex-col gap-2 pt-6 p-4">
                <p className="font-bold text-5xl">{facilityType.percentage}</p>
                <span>
                  <Badge className="bg-[#F0FBF4] text-[#01B348]">
                    from 0% last month
                  </Badge>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 items-center">
        {itemsDropdown.map((item, index) => (
          <div className="" key={index}>
            <Select
              value={selectedValues[index]}
              onValueChange={(value) => handleSelectChange(index, value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={item.value} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>{item.label}</SelectLabel>
                  {item.options.map((option, index) => (
                    <SelectItem value={option.value} key={index}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        ))}

        {/* Reset Button */}
        <div className="md:col-span-1 mt-4 md:mt-0">
          <button
            className="bg-red-500 text-white font-bold py-2 px-4 rounded w-full"
            onClick={handleReset} // Call your reset function here
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4">
        <div className="col-span-2 border rounded-lg">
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
                <ChartContainer
                  config={pieChartConfig}
                  className="mx-auto aspect-square max-h-[250px]"
                >
                  <PieChart width={500} height={500}>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={pieChartData}
                      innerRadius={30}
                      dataKey="value"
                      nameKey="label"
                      paddingAngle={5} // Adjust this value to increase/decrease spacing
                      label
                    />
                    <Legend />
                  </PieChart>
                  <ChartLegend content={<ChartLegendContent />} />
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="col-span-3 border rounded-lg">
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
                      tickFormatter={(value) => value.slice(0, 3)}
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

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4">
        <div className="col-span-2 border rounded-lg">
          <div className="border-b p-4 mb-4">
            <p className="font-bold text-xl">Issue Status</p>
            <p className="text-sm">Compare resolved vs pending issues.</p>
          </div>

          <div>
            <Card className="shadow-none border-none rounded-none">
              <CardContent>
                <ChartContainer config={lineChartConfig}>
                  <LineChart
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

        <div className="col-span-3 rounded-lg">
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
                dataRows={issues}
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

      <div className="grid w-full grid-cols-1 border pt-4 rounded-lg mt-4 overflow-auto">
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
            emptyStatusTitle="You haven’t created inspections"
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
