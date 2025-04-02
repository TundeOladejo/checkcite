"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import CustomIcons from "@/components/CustomIcons";
import { DateRangePicker } from "@/components/DateRangePicker";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import UsersComboBox from "@/components/UsersComboBox";
import convertTimestampToISO from "@/utils/formatTimeStamp";
import getUniqueObjectsWithCount from "@/utils/getUniquefacilities";
import { fetchAssignees } from "@/lib/fetchAssignees";

const ExportReport = ({
  combinedData,
  issues,
  mappedFacilities,
  mappedFacilityTypes,
  mappedLocation,
  overallQualityScore,
}) => {
  const [exporting, setExporting] = useState(false);
  const [exportReady, setExportReady] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [selectedFacilityTypes, setSelectedFacilityTypes] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedDateRange, setSelectedDateRange] = useState({
    from: null,
    to: null,
  });
  const [selectedReportTypes, setSelectedReportTypes] = useState([]);
  const [selectedExportFormat, setSelectedExportFormat] = useState("PDF");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [html2pdf, setHtml2pdf] = useState(null);
  const [handlers, setHandlers] = useState([]);

  // Load user data and html2pdf only on client side
  useEffect(() => {
    // Safely access localStorage
    if (typeof window !== 'undefined') {
      const storedUserData = localStorage.getItem("userData");
      if (storedUserData) {
        setUserData(JSON.parse(storedUserData));
      }
    }

    // Dynamically import html2pdf
    import('html2pdf.js').then((module) => {
      setHtml2pdf(() => module.default);
    });

    // Fetch assignees
    const fetchHandlers = async () => {
      try {
        const fetchedData = await fetchAssignees();
        const handlerData = fetchedData.map((doc) => ({
          id: doc.id,
          name: doc.name || doc.email,
        }));
        setHandlers(handlerData);
      } catch (error) {
        console.error("Error fetching assignees:", error);
      }
    };

    fetchHandlers();
  }, []);

  // Handle filter changes
  const handleFacilityChange = (values) => {
    setSelectedFacilities(values);
  };

  const handleFacilityTypeChange = (values) => {
    setSelectedFacilityTypes(values);
  };

  const handleLocationChange = (values) => {
    setSelectedLocations(values);
  };

  const handleDateRangeChange = (range) => {
    setSelectedDateRange(range);
  };

  const handleReportTypeChange = (values) => {
    setSelectedReportTypes(values);
  };

  // Reset all filters
  const handleReset = () => {
    setSelectedFacilities([]);
    setSelectedFacilityTypes([]);
    setSelectedLocations([]);
    setSelectedReportTypes([]);
    setSelectedExportFormat("PDF");
    setSelectedDateRange({ from: null, to: null });
    setExportError(null);
    toast.success("Filters have been reset.");
  };

  const getExportDate = () => {
    if (!selectedDateRange.from || !selectedDateRange.to) return "All Dates";
    const fromDate = new Date(selectedDateRange.from).toLocaleDateString();
    const toDate = new Date(selectedDateRange.to).toLocaleDateString();
    return `${fromDate} to ${toDate}`;
  };

  // Check if there is data to export
  const checkDataAvailability = () => {
    if (selectedReportTypes.length === 0) return false;

    switch (selectedReportTypes[0]) {
      case "Inspection Report":
        return combinedData.some((inspection) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(inspection.facility?.value)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(inspection.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
            ? selectedLocations.includes(inspection.address)
            : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
              ? new Date(inspection.schedule) >= new Date(selectedDateRange.from) &&
                new Date(inspection.schedule) <= new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        });

      case "Issue Report":
        return issues.some((issue) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(issue.facility?.value)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(issue.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
            ? selectedLocations.includes(issue.address)
            : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to && issue.createdAt
              ? new Date(issue.createdAt.seconds * 1000) >= new Date(selectedDateRange.from) &&
                new Date(issue.createdAt.seconds * 1000) <= new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        });

      default:
        return false;
    }
  };

  // Generate the report based on selected filters
  const generateReport = async () => {
    if (selectedReportTypes.length === 0) return {};

    // Create a map for quick lookup
    const handlerMap = new Map(handlers.map((h) => [h.id, h.name]));

    const reportData = {
      inspectionReport: [],
      issueReport: [],
    };

    if (selectedReportTypes.includes("Inspection Report")) {
      reportData.inspectionReport = combinedData
        .filter((inspection) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(inspection.facility?.value)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(inspection.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
            ? selectedLocations.includes(inspection.location?.id)
            : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
              ? new Date(inspection.schedule) >= new Date(selectedDateRange.from) &&
                new Date(inspection.schedule) <= new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        })
        .map((inspection) => ({
          serialNumber: inspection.serialNumber,
          facility: inspection.facility?.name || "N/A",
          assignee: inspection.assignee?.name || "N/A",
          type: inspection.type || "N/A",
          location: inspection.address || "N/A",
          date: inspection.schedule || "N/A",
        }));
    }

    if (selectedReportTypes.includes("Issue Report")) {
      reportData.issueReport = issues
        .filter((issue) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(issue.facility?.value)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(issue.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
            ? selectedLocations.includes(issue.location?.id)
            : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to && issue.createdAt
              ? new Date(issue.createdAt.seconds * 1000) >= new Date(selectedDateRange.from) &&
                new Date(issue.createdAt.seconds * 1000) <= new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        })
        .map((issue) => ({
          facility: issue.facility?.name || "N/A",
          type: issue.type || "N/A",
          location: issue.location?.address || "N/A",
          date: issue.createdAt || "N/A",
          status: issue.status || "N/A",
          description: issue.description || "N/A",
          issueId: issue.serialNumber,
          questions: issue.flaggedIssues || [],
          issueHandler: handlerMap.get(issue.issueHandler) || issue.issueHandler || "N/A",
          issueInspector: "N/A",
          notes: issue.comment || [],
          images: issue.image ? [issue.image] : [],
        }));
    }

    return reportData;
  };

  const downloadReport = async () => {
    if (!html2pdf || !userData) {
      toast.error("Export tools not ready yet. Please try again.");
      return;
    }

    try {
      // Generate the report data
      const reportData = await generateReport();
      const dateOfExport = getExportDate();

      // Filter and count issues
      const filteredPendingIssues = reportData.issueReport.filter((issue) => issue.status === "pending");
      const filteredClosedIssues = reportData.issueReport.filter((issue) => issue.status === "resolved");
      const pendingIssues = filteredPendingIssues.length || 0;
      const closedIssues = filteredClosedIssues.length || 0;

      // Get unique counts
      const facilitiesInspected = getUniqueObjectsWithCount(reportData.inspectionReport, 'facility');
      const allIssuesOverview = getUniqueObjectsWithCount(reportData.issueReport, 'facility');
      const pendingIssuesOverview = getUniqueObjectsWithCount(filteredPendingIssues, 'facility');
      const closedIssuesOverview = getUniqueObjectsWithCount(filteredClosedIssues, 'facility');

      // Create a container element for the report
      const reportContainer = document.createElement('div');
      reportContainer.id = 'report-container';
      reportContainer.className = 'px-4';

      // Add a cover page
      reportContainer.innerHTML = `
        <div class="pt-4">
          <img src="/checkcite.svg" alt="Logo" class="h-20 mb-4" />
          <h1 class="text-4xl font-bold">${userData.organizationName}</h1>
          <h2 class="text-8xl font-bold mt-16 mb-8">Inspection Report</h2><br>
          <p class="text-xl mt-8 capitalize"> <span class="font-bold">For:</span> ${selectedFacilityTypes.join(', ') || "All Facilities"}</p>
          <p class="text-xl mt-2">${dateOfExport}</p>
          <p class="text-4xl font-bold mt-40 capitalize">${userData.email.split("@")[0]}</p>
          <p class="text-xl text-gray-600 capitalize">${userData.role}</p>
        </div>
      `;

      // Add a summary section with a page break
      reportContainer.innerHTML += `
        <div style="page-break-before: always;" class="mt-2">
          <h3 class="text-4xl font-bold text-center uppercase mb-8">Report Overview</h3>
          ${reportData.inspectionReport.length > 0 ? `
            <div class="grid grid-cols-4 gap-8 mt-4">
              <div class="col-span-1">
                <p class="pb-4 font-bold text-lg">All Inspections</p>
                <p class="flex h-20 justify-center items-start border border-sky-500 rounded-lg text-bold text-4xl">${reportData.inspectionReport.length}</p>
              </div>
              <div class="col-span-3">
                <p class="font-bold text-lg">Facilities Inspected</p>
                ${facilitiesInspected.map((facility) => `
                  <p>
                    <span>${facility.facility}</span> :
                    <span>${facility.noOfInspections}</span>
                  </p>
                `).join('')}
              </div>
            </div>
          ` : ""}

          <div class="grid grid-cols-4 gap-8 mt-4">
            <div class="col-span-1">
              <p class="pb-4 font-bold text-lg">All Issues</p>
              <p class="flex h-20 justify-center items-start border border-purple-500 rounded-lg text-bold text-4xl">${reportData.issueReport.length}</p>
            </div>
            <div class="col-span-3">
              <p class="font-bold text-lg">Issues Overview</p>
              ${allIssuesOverview.map((facility) => `
                <p>
                  <span>${facility.facility}</span> :
                  <span>${facility.noOfInspections}</span>
                </p>
              `).join('')}
            </div>
          </div>

          <div class="grid grid-cols-4 gap-8 mt-4">
            <div class="col-span-1">
              <p class="pb-4 font-bold text-lg">Pending Issues</p>
              <p class="flex h-20 justify-center items-start border border-red-500 rounded-lg text-bold text-4xl">${pendingIssues}</p>
            </div>
            <div class="col-span-3">
              <p class="font-bold text-lg">Pending Issues Overview</p>
              ${pendingIssuesOverview.map((facility) => `
                <p>
                  <span>${facility.facility}</span> :
                  <span>${facility.noOfInspections}</span>
                </p>
              `).join('')}
            </div>
          </div>

          <div class="grid grid-cols-4 gap-8 mt-4">
            <div class="col-span-1">
              <p class="pb-4 font-bold text-lg">Closed Issues</p>
              <p class="flex h-20 justify-center items-start border border-slate-500 rounded-lg text-bold text-4xl">${closedIssues}</p>
            </div>
            <div class="col-span-3">
              <p class="font-bold text-lg">Closed Issues Overview</p>
              ${closedIssuesOverview.map((facility) => `
                <p>
                  <span>${facility.facility}</span> :
                  <span>${facility.noOfInspections}</span>
                </p>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      // Add detailed issue reports if they exist
      if (reportData.issueReport.length > 0) {
        reportContainer.innerHTML += `
          <div style="page-break-before: always;" class="mt-2">
            <h3 class="text-4xl font-bold text-center uppercase mb-8">Issue Details</h3>
            ${reportData.issueReport.map((issue, index) => `
              <div class="mt-4">
                <p class="text-lg font-bold">${issue.facility}</p>
                <p><strong>Serial Number:</strong> ${issue.issueId}</p>
                <p><strong>Handled By:</strong> ${issue.issueHandler}</p>
                <p><strong>Date:</strong> ${convertTimestampToISO(issue.date)}</p>
                <p class="capitalize"><strong>Type:</strong> ${issue.type}</p>
                <p class="capitalize"><strong>Status:</strong> ${issue.status}</p>

                ${issue.questions.length > 0 ? `
                  <div class="mt-2">
                    <p class="font-bold">Questions:</p>
                    <ul class="list-disc pl-5">
                      ${issue.questions.map((question) => `
                        <li>${question}</li>
                      `).join('')}
                    </ul>
                  </div>
                ` : ''}

                ${issue.notes.length > 0 ? `
                  <div class="mt-2">
                    <p class="font-bold">Notes:</p>
                    <ul class="list-disc pl-5">
                      ${issue.notes.map((note) => `
                        <li>${note}</li>
                      `).join('')}
                    </ul>
                  </div>
                ` : ''}

                ${issue.images.length > 0 ? `
                  <div class="mt-2">
                    <p class="font-bold">Images:</p>
                    <div class="flex flex-wrap gap-2">
                      ${issue.images.map((image) => `
                        <img
                          src="${image}"
                          alt="Issue Image"
                          style="max-width: 150px; max-height: 80px; object-fit: cover; border-radius: 0.375rem;"
                        />
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
              ${index < reportData.issueReport.length - 1 ? '<hr class="my-4">' : ''}
            `).join('')}
          </div>
        `;
      }

      // Append the report container to the body
      document.body.appendChild(reportContainer);

      // Convert the report container to PDF
      await html2pdf()
        .from(reportContainer)
        .set({
          margin: [10, 10, 10, 10],
          filename: 'inspection_report.pdf',
          pagebreak: { mode: 'avoid-all' },
          html2canvas: { scale: 2 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .save();

      // Clean up
      document.body.removeChild(reportContainer);
      return true;
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF. Please try again.");
      return false;
    }
  };

  // Handle export
  const handleExport = async () => {
    if (selectedReportTypes.length === 0) {
      toast.error("Please select a report type.");
      return;
    }

    setExporting(true);
    setExportReady(false);
    setExportError(null);

    try {
      const hasData = checkDataAvailability();
      if (!hasData) {
        setExportError("No data available for the selected filters.");
        toast.warning("No data available for the selected filters.");
        return;
      }

      // Simulate progress updates
      for (let i = 0; i <= 100; i += 10) {
        setExportProgress(i);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Generate and download the report
      const success = await downloadReport();

      if (success) {
        setExportReady(true);
        toast.success("Report downloaded successfully!");
        setIsDialogOpen(false);
      }
    } catch (error) {
      setExportError("An error occurred during export.");
      console.error("Export error:", error);
      toast.error("An error occurred during export.");
    } finally {
      setExporting(false);
      setExportReady(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="flex justify-between md:justify-end gap-4">
      <div className="flex justify-between md:justify-end gap-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="flex gap-2 border-[#D22779] text-[#D22779] rounded-lg"
            >
              <CustomIcons name="settings" />
              <span className="flex gap-2 justify-center">
                <CustomIcons name="download" /> <span>Export Data</span>
              </span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Export Options</DialogTitle>
              <DialogDescription>
                Select a report type and export format to generate your report.
              </DialogDescription>
            </DialogHeader>

            {exporting && (
              <div className="mt-4 w-full">
                <Progress value={exportProgress} className="h-2" />
                <p className="text-sm text-muted-foreground mt-2">
                  Exporting... {exportProgress}%
                </p>
              </div>
            )}

            {exportError && (
              <div className="mt-4 text-red-600">
                <p>{exportError}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-2">Facilities</label>
                <UsersComboBox
                  comboBoxData={mappedFacilities.map((facility) => ({
                    name: facility.name,
                    value: facility.value,
                  }))}
                  value={selectedFacilities}
                  onSelect={handleFacilityChange}
                  multiple
                  placeholder="Select facilities"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Facility Types</label>
                <UsersComboBox
                  comboBoxData={mappedFacilityTypes.map((type) => ({
                    name: type.name,
                    value: type.value,
                  }))}
                  value={selectedFacilityTypes}
                  onSelect={handleFacilityTypeChange}
                  multiple
                  placeholder="Select types"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Date Range</label>
                <DateRangePicker
                  value={selectedDateRange}
                  onDateRangeChange={handleDateRangeChange}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Report Types</label>
                <UsersComboBox
                  comboBoxData={[
                    { name: "Inspection Report", value: "Inspection Report" },
                    { name: "Issue Report", value: "Issue Report" },
                  ]}
                  value={selectedReportTypes}
                  onSelect={handleReportTypeChange}
                  multiple={false}
                  placeholder="Select report type"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Export Format</label>
                <UsersComboBox
                  comboBoxData={[
                    { name: "PDF", value: "PDF" },
                  ]}
                  value={selectedExportFormat}
                  onSelect={setSelectedExportFormat}
                  multiple={false}
                />
              </div>
            </div>

            <DialogFooter className="mt-4">
              <div className="flex justify-between w-full">
                <Button
                  variant="destructive"
                  onClick={handleReset}
                  disabled={exporting}
                >
                  Reset
                </Button>

                <Button
                  onClick={handleExport}
                  disabled={exporting || selectedReportTypes.length === 0}
                  className="bg-[#D22779] text-white hover:bg-[#D22779]/90"
                >
                  {exporting ? "Exporting..." : "Download Report"}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ExportReport;
