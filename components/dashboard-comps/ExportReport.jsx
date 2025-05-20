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
import { PiExportFill } from "react-icons/pi";
import { IoCloseCircleSharp } from "react-icons/io5";

const ExportReport = ({
  combinedData,
  issues,
  mappedFacilities,
  mappedFacilityTypes,
  mappedLocation,
  overallQualityScore,
  closePanel,
}) => {
  const [exporting, setExporting] = useState(false);
  const [exportReady, setExportReady] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [selectedFacilities, setSelectedFacilities] = useState([]); // Array for facilities
  const [selectedFacilityTypes, setSelectedFacilityTypes] = useState([]); // Array for facility types
  const [selectedLocations, setSelectedLocations] = useState([]); // Array for locations
  const [selectedDateRange, setSelectedDateRange] = useState({
    from: null,
    to: null,
  });
  const [selectedReportTypes, setSelectedReportTypes] = useState([]); // Array for report types
  const [selectedExportFormat, setSelectedExportFormat] = useState("PDF");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [exportData, setExportData] = useState(null);
  const [exportDateRange, setExportDateRange] = useState(null);
  const [userData, setUserData] = useState(null);
  const [html2pdf, setHtml2pdf] = useState(null);

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    }

    // Dynamically import html2pdf
    import("html2pdf.js").then((module) => {
      setHtml2pdf(() => module.default);
    });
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
    const fromDate = new Date(selectedDateRange.from).toLocaleDateString();
    const toDate = new Date(selectedDateRange.to).toLocaleDateString();
    return `${fromDate} to ${toDate}`;
  };

  // Check if there is data to export
  const checkDataAvailability = () => {
    if (selectedReportTypes.length === 0) return false;
    console.log("selectedFacilities", selectedFacilities);
    console.log("selectedFacilityTypes", selectedFacilityTypes);
    console.log("selectedDateRange", selectedDateRange);

    console.log("combinedData", combinedData)

    switch (selectedReportTypes[0]) {
      case "Inspection Report":
        return combinedData.some((inspection) => {
          const matchesFacility =
            selectedFacilities.length > 0
              ? selectedFacilities.includes(inspection.facility?.id || inspection.facility?.value)
              : true;
          const matchesFacilityType =
            selectedFacilityTypes.length > 0
              ? selectedFacilityTypes.includes(inspection.type)
              : true;
          const matchesLocation =
            selectedLocations.length > 0
              ? selectedLocations.includes(inspection.address)
              : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
              ? new Date(inspection.schedule) >=
                  new Date(selectedDateRange.from) &&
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
          const matchesFacility =
            selectedFacilities.length > 0
              ? selectedFacilities.includes(issue.facility?.value)
              : true;
          const matchesFacilityType =
            selectedFacilityTypes.length > 0
              ? selectedFacilityTypes.includes(issue.type)
              : true;
          const matchesLocation =
            selectedLocations.length > 0
              ? selectedLocations.includes(issue.address)
              : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to && issue.createdAt
              ? new Date(issue.createdAt.seconds * 1000) >=
                  new Date(selectedDateRange.from) &&
                new Date(issue.createdAt.seconds * 1000) <=
                  new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        });

      case "Maintenance Report":
        return combinedData.some((maintenance) => {
          const matchesFacility =
            selectedFacilities.length > 0
              ? selectedFacilities.includes(maintenance.facility?.value)
              : true;
          const matchesFacilityType =
            selectedFacilityTypes.length > 0
              ? selectedFacilityTypes.includes(maintenance.type)
              : true;
          const matchesLocation =
            selectedLocations.length > 0
              ? selectedLocations.includes(maintenance.location?.id)
              : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
              ? new Date(maintenance.date) >=
                  new Date(selectedDateRange.from) &&
                new Date(maintenance.date) <= new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        });

      default:
        return false; // No report type selected
    }
  };

  // Generate the report based on selected filters
  const generateReport = async () => {
    if (selectedReportTypes.length === 0) return {};

    // Fetch all assignees
    const fetchedData = await fetchAssignees();
    const handlers = fetchedData.map((doc) => ({
      id: doc.id,
      name: doc.name || doc.email,
    }));

    // Create a map for quick lookup
    const handlerMap = new Map(handlers.map((h) => [h.id, h.name]));

    const reportData = {
      inspectionReport: [],
      issueReport: [],
      maintenanceReport: [],
    };

    if (selectedReportTypes.includes("Inspection Report")) {
      reportData.inspectionReport = combinedData
        .filter((inspection) => {
          const matchesFacility =
            selectedFacilities.length > 0
              ? selectedFacilities.includes(inspection.facility?.value)
              : true;
          const matchesFacilityType =
            selectedFacilityTypes.length > 0
              ? selectedFacilityTypes.includes(inspection.type)
              : true;
          const matchesLocation =
            selectedLocations.length > 0
              ? selectedLocations.includes(inspection.location?.id)
              : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
              ? new Date(inspection.schedule) >=
                  new Date(selectedDateRange.from) &&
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
      console.log("Issues", issues);
      reportData.issueReport = issues
        .filter((issue) => {
          const matchesFacility =
            selectedFacilities.length > 0
              ? selectedFacilities.includes(issue.facility?.value)
              : true;
          const matchesFacilityType =
            selectedFacilityTypes.length > 0
              ? selectedFacilityTypes.includes(issue.type)
              : true;
          const matchesLocation =
            selectedLocations.length > 0
              ? selectedLocations.includes(issue.location?.id)
              : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to && issue.createdAt
              ? new Date(issue.createdAt.seconds * 1000) >=
                  new Date(selectedDateRange.from) &&
                new Date(issue.createdAt.seconds * 1000) <=
                  new Date(selectedDateRange.to)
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
          questions: issue.flaggedIssues, // Array of questions
          issueHandler:
            handlerMap.get(issue.issueHandler) || issue.issueHandler,
          issueInspector: "N/A", // Add logic to fetch inspector if available
          notes: issue.comment || [], // Array of notes
          image: issue.image || null,
        }));
    }

    if (selectedReportTypes.includes("Maintenance Report")) {
      reportData.maintenanceReport = combinedData
        .filter((maintenance) => {
          const matchesFacility =
            selectedFacilities.length > 0
              ? selectedFacilities.includes(maintenance.facility?.value)
              : true;
          const matchesFacilityType =
            selectedFacilityTypes.length > 0
              ? selectedFacilityTypes.includes(maintenance.type)
              : true;
          const matchesLocation =
            selectedLocations.length > 0
              ? selectedLocations.includes(maintenance.location?.id)
              : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
              ? new Date(maintenance.date) >=
                  new Date(selectedDateRange.from) &&
                new Date(maintenance.date) <= new Date(selectedDateRange.to)
              : true;

          return (
            matchesFacility &&
            matchesFacilityType &&
            matchesLocation &&
            matchesDateRange
          );
        })
        .map((maintenance) => ({
          "Maintenance ID": maintenance.id,
          Facility: maintenance.facility?.name || "N/A",
          "Facility Type": maintenance.type || "N/A",
          Location: maintenance.location?.address || "N/A",
          Date: formatTimestamp(maintenance.createdAt) || "N/A",
          Status: maintenance.status || "N/A",
          Description: maintenance.description || "N/A",
        }));
    }
    return reportData;
  };

  const downloadReport = async () => {
    // Generate the report data
    if (!html2pdf || !userData) return;
    const reportData = await generateReport();
    // const storedUserData = localStorage.getItem("userData");
    const parsedData = userData;
    const dateOfExport = getExportDate();
    const filteredPendingIssues = reportData.issueReport.filter(
      (issue) => issue.status === "pending"
    );
    const filteredClosedIssues = reportData.issueReport.filter(
      (issue) => issue.status === "resolved"
    );
    const pendingIssues = filteredPendingIssues.length || 0;
    const closedIssues = filteredClosedIssues.length || 0;
    const facilitiesInspected = getUniqueObjectsWithCount(
      reportData.inspectionReport,
      "facility"
    );
    const allIsuesOverview = getUniqueObjectsWithCount(
      reportData.issueReport,
      "facility"
    );
    const pendingIssuesOverview = getUniqueObjectsWithCount(
      filteredPendingIssues,
      "facility"
    );
    const closedIssuesOverview = getUniqueObjectsWithCount(
      filteredClosedIssues,
      "facility"
    );

    // Create a container element for the report
    const reportContainer = document.createElement("div");
    reportContainer.id = "report-container";
    reportContainer.className = "px-4"; // Add Tailwind CSS classes for styling

    // Add a cover page
    reportContainer.innerHTML = `
    <div class="pt-4">
      <img src="/checkcite.svg" alt="Logo" class="h-20 mb-4" />
      <h1 class="text-4xl font-bold">${parsedData.organizationName}</h1>
      <h2 class="text-8xl font-bold mt-16 mb-8">Inspection Report</h2><br>
      <p class="text-xl mt-8 capitalize"> <span class="font-bold">For:</span> ${selectedFacilityTypes}</p>
      <p class="text-xl mt-2">${dateOfExport}</p>
      <p class="text-4xl font-bold mt-40 capitalize">${
        parsedData.email.split("@")[0]
      }</p>
      <p class="text-xl text-gray-600 capitalize">${parsedData.role}</p>
    </div>
  `;

    // Add a summary section with a page break
    reportContainer.innerHTML += `
      <div style="page-break-before: always;" class="mt-2">
        <h3 class="text-4xl font-bold text-center uppercase mb-8">Report Overview</h3>
         ${
           reportData.inspectionReport.length > 0
             ? `<div class="grid grid-cols-4 gap-8 mt-4">
          <div class="col-span-1">
            <p class="pb-4 font-bold text-lg">All Inspections</p>
            <p class="flex h-20 justify-center items-start border border-sky-500 rounded-lg text-bold text-4xl">${
              reportData.inspectionReport.length
            }</p>
          </div>
          <div class="col-span-3">
            <p class="font-bold text-lg">Facilities Inspected</p>
            ${facilitiesInspected
              .map(
                (facility) => `
              <p>
              <span>${facility.facility}</span> :
              <span>${facility.noOfInspections}</span>
            </p>
            `
              )
              .join("")}
          </div>
        </div>`
             : ""
         }

        <div class="grid grid-cols-4 gap-8 mt-4">
          <div class="col-span-1">
            <p class="pb-4 font-bold text-lg">All Issues</p>
            <p class="flex h-20 justify-center items-start border border-purple-500 rounded-lg text-bold text-4xl">${
              reportData.issueReport.length
            }</p>
          </div>
          <div class="col-span-3">
            <p class="font-bold text-lg">Issues Overview</p>
            ${allIsuesOverview
              .map(
                (facility) => `
              <p>
              <span>${facility.facility}</span> :
              <span>${facility.noOfInspections}</span>
            </p>
            `
              )
              .join("")}
          </div>
        </div>
        <div class="grid grid-cols-4 gap-8 mt-4">
          <div class="col-span-1">
            <p class="pb-4 font-bold text-lg">Pending Issues</p>
            <p class="flex h-20 justify-center items-start border border-red-500 rounded-lg text-bold text-4xl">${pendingIssues}</p>
          </div>
          <div class="col-span-3">
            <p class="font-bold text-lg">Issues Overview</p>
            ${pendingIssuesOverview
              .map(
                (facility) => `
              <p>
              <span>${facility.facility}</span> :
              <span>${facility.noOfInspections}</span>
            </p>
            `
              )
              .join("")}
          </div>
        </div>
        <div class="grid grid-cols-4 gap-8 mt-4">
          <div class="col-span-1">
            <p class="pb-4 font-bold text-lg">Closed Issues</p>
            <p class="flex h-20 justify-center items-start border border-slate-500 rounded-lg text-bold text-4xl">${closedIssues}</p>
          </div>
          <div class="col-span-3">
            <p class="font-bold text-lg">Issues Overview</p>
            ${closedIssuesOverview
              .map(
                (facility) => `
              <p>
              <span>${facility.facility}</span> :
              <span>${facility.noOfInspections}</span>
            </p>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    // Add detailed inspection reports with page breaks
    if (reportData.inspectionReport.length > 0) {
      reportContainer.innerHTML += `
      <div style="page-break-before: always;" class="mt-2">
        <h3 class="text-4xl font-bold text-center uppercase mb-8">Report Details</h3>
        <div class="grid grid-cols-4 gap-8 mt-4">
          <div class="cols-span-1">
            <p class="pb-4 font-bold text-lg">Pending Issues</p>
            <p class="flex h-20 justify-center items-start border border-red-500 rounded-lg text-bold text-4xl">${
              reportData.issueReport.length
            }</p>
          </div>
          <div class="cols-span-3">
            <p class="font-bold text-lg">Issues Overview</p>
             ${pendingIssuesOverview
               .map(
                 (facility) => `
              <p>
              <span>${facility.facility}</span> :
              <span>${facility.noOfInspections}</span>
            </p>
            `
               )
               .join("")}
          </div>
        </div>
        ${reportData.issueReport
          .map(
            (issue, index) => `
          <div class="mt-4">
            <p class="text-lg font-bold">${issue.facility}</p>
            <p><strong>Serial Number:</strong> ${issue.issueId}</p>
            <p><strong>Inspected By:</strong> ${
              issue.issueInspector.split("@")[0]
            }</p>
            <p><strong>Handled By:</strong> ${issue.issueHandler}</p>
            <p>${convertTimestampToISO(issue.date)}</p>
            <p class="capitalize">${issue.type}</p>
            ${
              issue.questions
                ? `
              <div class="mt-2">
                <p class="font-bold">Questions:</p>
                <ul class="list-disc pl-5">
                  ${issue.questions
                    .map(
                      (question) => `
                    <li>${question}</li>
                  `
                    )
                    .join("")}
                </ul>
              </div>
            `
                : ""
            }
            ${
              issue.notes
                ? `
              <div class="mt-2">
                <p class="font-bold">Notes:</p>
                <ul class="list-disc pl-5">
                  ${issue.notes
                    .map(
                      (note) => `
                    <li>${note}</li>
                  `
                    )
                    .join("")}
                </ul>
              </div>
            `
                : ""
            }

             ${
               issue.images
                 ? `
              <div class="mt-2">
                <p class="font-bold">Images:</p>
                <ul class="list-disc pl-5">
                  ${issue.images
                    .map(
                      (image) => `
                    <img
                      src={${image}}
                      alt={Preview ${image}}
                      className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                    />
                  `
                    )
                    .join("")}
                </ul>
              </div>
            `
                 : ""
             }
          </div>
          ${
            index < reportData.inspectionReport.length - 1
              ? '<hr class="my-4">'
              : ""
          }
        `
          )
          .join("")}
      </div>
    `;
    }

    // Add detailed issue reports with page breaks
    // if (reportData.issueReport.length > 0) {
    //   reportContainer.innerHTML += `
    //   <div style="page-break-before: always;" class="mt-8">
    //     <h3 class="text-2xl font-bold">Detailed Report of Issues</h3>
    //     ${reportData.issueReport.map((issue, index) => `
    //       <div class="mt-4">
    //         <p class="text-lg font-bold">Issue ID: ${issue.issueId}</p>
    //         <p><strong>Facility:</strong> ${issue.facility}</p>
    //         <p><strong>Type:</strong> ${issue.type}</p>
    //         <p><strong>Location:</strong> ${issue.location}</p>
    //         <p><strong>Status:</strong> ${issue.status}</p>
    //         <p><strong>Description:</strong> ${issue.description}</p>
    //         ${issue.questions ? `
    //           <div class="mt-2">
    //             <p class="font-bold">Questions:</p>
    //             <ul class="list-disc pl-5">
    //               ${issue.questions.map((question) => `
    //                 <li>${question}</li>
    //               `).join('')}
    //             </ul>
    //           </div>
    //         ` : ''}
    //         ${issue.notes ? `
    //           <div class="mt-2">
    //             <p class="font-bold">Notes:</p>
    //             <ul class="list-disc pl-5">
    //               ${issue.notes.map((note) => `
    //                 <li>${note}</li>
    //               `).join('')}
    //             </ul>
    //           </div>
    //         ` : ''}
    //       </div>
    //       ${index < reportData.issueReport.length - 1 ? '<hr class="my-4">' : ''}
    //     `).join('')}
    //   </div>
    // `;
    // }

    // Append the report container to the body
    document.body.appendChild(reportContainer);

    // Convert the report container to PDF
    html2pdf()
      .from(reportContainer)
      .set({
        margin: [10, 10, 10, 10], // Margins: top, right, bottom, left
        filename: "report.pdf",
        pagebreak: { mode: "avoid-all" }, // Avoid unnecessary page breaks
        html2canvas: { scale: 2 }, // Improve resolution
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }, // PDF format
      })
      .save()
      .then(() => {
        // Clean up by removing the report container
        document.body.removeChild(reportContainer);
      });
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
        setExportError("No data to export.");
        return;
      }

      // Simulate progress updates
      for (let i = 0; i <= 100; i += 10) {
        setExportProgress(i);
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      // Generate the report and set exportData
      const report = await generateReport();
      console.log("Generated Report:", report); // Debugging
      setExportData(report); // Set exportData here

      // Ensure exportData is set before proceeding
      if (!report) {
        console.error("Report is null or undefined.");
        toast.error("No data available to export.");
        return;
      }

      // Wait for the state to update (optional, if needed)
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Now call downloadReport
      downloadReport(report);

      setExportReady(true);
      toast.success("Export is ready for download.");
      setIsDialogOpen(false);
    } catch (error) {
      setExportError("An error occurred during export.");
      console.error("Export error:", error);
      toast.error("An error occurred during export.");
    } finally {
      setExporting(false);
      setExportReady(false);
    }
  };

  return (
    <div className="w-full">
      {/* <DialogHeader>
              <DialogTitle>Export Options</DialogTitle>
              <DialogDescription>
                Select a report type and export format to generate your report.
              </DialogDescription>
            </DialogHeader> */}

      {exporting && (
        <div className="mt-4 w-full">
          <Progress value={exportProgress} className="h-2" />
          <p className="text-sm text-muted-foreground mt-2">
            Exporting... {exportProgress}%
          </p>
        </div>
      )}

      {exportReady && (
        <div className="mt-4 text-green-600">
          <p>Export is ready for download.</p>
        </div>
      )}

      {exportError && (
        <div className="mt-4 text-red-600">
          <p>{exportError}</p>
        </div>
      )}

      <p className="font-semibold text-lg">Export</p>

      <div className="flex flex-wrap w-full gap-2 mt-4 items-end">
        {/* Facility Filter */}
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
          />
        </div>

        {/* Facility Type Filter */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Facility Types
          </label>
          <UsersComboBox
            comboBoxData={mappedFacilityTypes.map((type) => ({
              name: type.name,
              value: type.value,
            }))}
            value={selectedFacilityTypes}
            onSelect={handleFacilityTypeChange}
            multiple
          />
        </div>

        {/* Date Range Picker */}
        <div className="">
          <label className="block text-sm font-medium mb-2">Date Range</label>
          <DateRangePicker
            value={selectedDateRange}
            onDateRangeChange={handleDateRangeChange}
          />
        </div>

        {/* Report Type Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Report Types</label>
          <UsersComboBox
            comboBoxData={[
              { name: "Inspection Report", value: "Inspection Report" },
              { name: "Issue Report", value: "Issue Report" },
              // { name: "Maintenance Report", value: "Maintenance Report" },
            ]}
            value={selectedReportTypes}
            onSelect={handleReportTypeChange}
            multiple
          />
        </div>

        {/* Export Format Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Export Format
          </label>
          <UsersComboBox
            comboBoxData={[
              { name: "PDF", value: "PDF" },
              // { name: "Excel", value: "Excel" },
              // { name: "CSV", value: "CSV" },
            ]}
            value={selectedExportFormat}
            onSelect={setSelectedExportFormat}
          />
        </div>

        <Button
          variant="outline"
          className="border-[#D22779] h-12 text-[#D22779] rounded-lg"
          onClick={handleExport}
          disabled={exporting || selectedReportTypes.length === 0}
        >
          Download
        </Button>

        <button
          className="bg-[#0063B2] h-12 text-white py-2 px-4 rounded"
          onClick={handleReset}
        >
          Clear Fields
        </button>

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
  );
};

export default ExportReport;
