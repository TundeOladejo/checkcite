"use client";
import { useState } from "react";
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
import jsPDF from "jspdf";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import UsersComboBox from "@/components/UsersComboBox";
import { formatDate } from "@/utils/formatDate";
import { assign } from "nodemailer/lib/shared";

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

  // Check if there is data to export
  const checkDataAvailability = () => {
    if (selectedReportTypes.length === 0) return false;
    console.log("selectedFacilities", selectedFacilities)
    console.log("selectedFacilityTypes", selectedFacilityTypes)
    console.log("selectedDateRange", selectedDateRange)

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
            selectedDateRange.from && selectedDateRange.to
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
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(maintenance.facility?.value)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(maintenance.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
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
  const generateReport = () => {
    if (selectedReportTypes.length === 0) return {};
  
    const reportData = {
      inspectionReport: [],
      issueReport: [],
      maintenanceReport: [],
    };
  
    if (selectedReportTypes.includes("Inspection Report")) {
      reportData.inspectionReport = combinedData
        .filter((inspection) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(inspection.facility?.id)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(inspection.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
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
          status: inspection.status || "N/A",
          score: inspection.score || "N/A",
        }));
    }
  
    if (selectedReportTypes.includes("Issue Report")) {
      reportData.issueReport = issues
        .filter((issue) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(issue.facility?.id)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(issue.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
            ? selectedLocations.includes(issue.location?.id)
            : true;
          const matchesDateRange =
            selectedDateRange.from && selectedDateRange.to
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
          issueHandler: issue.issueHandler,
          issueInspector: "N/A", // Add logic to fetch inspector if available
          notes: issue.comment || "N/A", // Array of notes
          image: issue.image || null,
        }));
    }
  
    if (selectedReportTypes.includes("Maintenance Report")) {
      reportData.maintenanceReport = combinedData
        .filter((maintenance) => {
          const matchesFacility = selectedFacilities.length > 0
            ? selectedFacilities.includes(maintenance.facility?.id)
            : true;
          const matchesFacilityType = selectedFacilityTypes.length > 0
            ? selectedFacilityTypes.includes(maintenance.type)
            : true;
          const matchesLocation = selectedLocations.length > 0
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

  const downloadReport = async (report) => {
    const doc = new jsPDF();
  
    // Add content to the first page
    const imgData = "/checkcite.png";
    doc.addImage(imgData, "PNG", 10, 5, 50, 15);
  
    const teamName = "Imperium";
    doc.setFontSize(36);
    doc.text(teamName, 10, 40);
  
    const reportTitle = "Status Report";
    doc.setFontSize(64);
    doc.setTextColor("#D22779");
    doc.text(reportTitle, 10, 140);
  
    const generatedBy = "Babatunde Oladejo";
    doc.setFontSize(18);
    doc.setTextColor("#333333");
    doc.text(generatedBy, 10, 260);
  
    const generatedByRole = "Admin";
    doc.setFontSize(14);
    doc.setTextColor("#4E5D6C");
    doc.text(generatedByRole, 10, 265);
  
    const reportDate = `${new Date().toISOString().split("T")[0]}`;
    doc.setFont("Lekton", "normal");
    doc.setFontSize(12);
    doc.text(reportDate, 180, 290);
  
    doc.setFontSize(14);
    doc.text(teamName, 10, 310);
  
    // Add a new page for the Summary section
    doc.addPage();
  
    // Add content to the second page
    doc.setFontSize(24);
    doc.setTextColor("#333333");
    doc.text("Summary", 10, 20);
  
    // Center "Overall Summary for Each Site"
    doc.setFontSize(18);
    doc.setTextColor("#4E5D6C");
    const summaryText = "Overall Summary for Each Site";
    const pageWidth = doc.internal.pageSize.getWidth();
    const textWidth = doc.getTextWidth(summaryText);
    const xCoordinate = (pageWidth - textWidth) / 2;
    doc.text(summaryText, xCoordinate, 40);
  
    // Center the scoreSummary
    doc.setFontSize(58);
    doc.setTextColor("#333333");
    const scoreSummary = overallQualityScore;
    const scoreTextWidth = doc.getTextWidth(scoreSummary);
    const scoreXCoordinate = (pageWidth - scoreTextWidth) / 2;
    doc.text(`${scoreSummary}%`, scoreXCoordinate, 60);
  
    // Add the 4 records in two rows (centered)
    const records = [
      { heading: "Total Sites Monitored", value: "10" },
      { heading: "Total Issues Raised", value: "25" },
      { heading: "Total Closed Issues Raised", value: "18" },
      { heading: "Total Open Issues Raised", value: "7" },
    ];
  
    const startY = 90; // Starting y-coordinate for the records
    const rowHeight = 30; // Vertical spacing between rows
    const columnWidth = 90; // Horizontal spacing between columns
  
    // Calculate the total width of the two columns
    const totalWidth = 2 * columnWidth; // Two columns
    const startX = (pageWidth - totalWidth) / 2; // Centered starting x-coordinate
  
    doc.setFontSize(14);
    doc.setTextColor("#333333");
  
    records.forEach((record, index) => {
      const row = Math.floor(index / 2); // Determine the row (0 or 1)
      const col = index % 2; // Determine the column (0 or 1)
  
      const x = startX + col * columnWidth; // Calculate x-coordinate based on column
      const y = startY + row * rowHeight; // Calculate y-coordinate based on row
  
      // Draw the underlined heading
      doc.setFont(undefined, "bold"); // Set font to bold for the heading
      doc.text(record.heading, x, y);
      const headingWidth = doc.getTextWidth(record.heading);
      doc.line(x, y + 2, x + headingWidth, y + 2); // Draw a line under the heading
  
      // Draw the value
      doc.setFont(undefined, "normal"); // Reset font to normal for the value
      doc.text(record.value, x, y + 10);
    });

    if (selectedReportTypes.includes("Inspection Report")) {
      // Add a new page for the Detailed Report of Inspections
      doc.addPage();
  
      // Add content to the third page
      doc.setFontSize(24);
      doc.setTextColor("#333333");
      doc.text("Detailed Report of Inspections", 10, 20);
  
      // Fetch inspection data
      const exportData = generateReport();
      const inspectionsList = exportData.inspectionReport;
  
      let currentY = 40; // Starting y-coordinate for the first inspection
  
      inspectionsList.forEach((inspection, index) => {
        // Add Serial Number
        doc.setFontSize(16);
        doc.setFont(undefined, "bold");
        doc.text(`Serial Number: ${inspection.serialNumber}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add Facility Name
        doc.setFontSize(14);
        doc.text(`Facility Name: ${inspection.facility}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add Facility Type
        doc.setFontSize(14);
        doc.text(`Facility Type: ${inspection.type}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add Location
        doc.setFontSize(14);
        doc.text(`Location: ${inspection.location}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add Date
        doc.setFontSize(14);
        doc.text(`Date: ${inspection.date}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add Status
        doc.setFontSize(14);
        doc.text(`Status: ${inspection.status}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add Score
        doc.setFontSize(14);
        doc.text(`Score: ${inspection.score}`, 10, currentY);
        currentY += 10; // Move to the next line
  
        // Add spacing between inspections
        currentY += 10;
      });
    }

    if (selectedReportTypes.includes("Issue Report")) {
      // Add a new page for the Detailed Report of Open Issues
    doc.addPage();
  
    // Add content to the third page
    doc.setFontSize(24);
    doc.setTextColor("#333333");
    doc.text("Detailed Report of Open Issues", 10, 20);
  
    // Fetch issues data
    const exportData = generateReport();
    const issuesList = exportData.issueReport;
    const openIssues = issuesList
      .filter((issue) => issue.status === "pending")
  
    let currentY = 40; // Starting y-coordinate for the first issue
  
    openIssues.forEach((issue, index) => {
      // Add Issue ID
      doc.setFontSize(16);
      doc.setFont(undefined, "bold");
      doc.text(`Issue ID: ${issue.issueId}`, 10, currentY);
      currentY += 10; // Move to the next line
  
      // Add Issue Handler
      doc.setFontSize(14);
      doc.text(`Issue Handler: ${issue.issueHandler}`, 10, currentY);
      currentY += 10; // Move to the next line
  
      // Add Issue Inspector
      doc.setFontSize(14);
      doc.text(`Issue Inspector: ${issue.issueInspector}`, 10, currentY);
      currentY += 10; // Move to the next line
  
      // Add Questions (each on a new line with bullet points and wrapping)
      doc.text(`Questions`, 10, currentY);
      currentY += 10; // Move to the next line
      doc.setFontSize(12);
      doc.setFont(undefined, "normal");
      issue.questions.forEach((question) => {
        const bulletPoint = "• "; // Bullet point character
        const wrappedLines = doc.splitTextToSize(
          bulletPoint + question,
          pageWidth - 20
        ); // Wrap text to fit page width
        doc.text(wrappedLines, 10, currentY);
        currentY += 10 * wrappedLines.length; // Move down based on the number of lines
      });
  
      // Add Notes (each on a new line with bullet points and wrapping)
      doc.setFontSize(14);
      doc.setFont(undefined, "bold");
      doc.text(`Notes`, 10, currentY);
      currentY += 10; // Move to the next line
      doc.setFontSize(12);
      doc.setFont(undefined, "normal");
      issue.notes.forEach((note) => {
        const bulletPoint = "• "; // Bullet point character
        const wrappedLines = doc.splitTextToSize(
          bulletPoint + note,
          pageWidth - 20
        ); // Wrap text to fit page width
        doc.text(wrappedLines, 10, currentY);
        currentY += 10 * wrappedLines.length; // Move down based on the number of lines
      });
  
      // Add Image (if available)
      if (issue.image) {
        const img = new Image();
        img.src = issue.image; // Load the image
        doc.addImage(img, "JPEG", 10, currentY, 50, 50); // Adjust size as needed
        currentY += 60; // Move down after adding the image
      }
  
      // Add spacing between issues
      currentY += 10;
    });
    }
  
    // Save the PDF
    doc.save("issue_report.pdf");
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
      const report = generateReport();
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
    <div className="flex justify-between md:justify-end gap-4">
      <div className="flex justify-between md:justify-end gap-4">
        {/* Dialog for Export Options */}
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
          <DialogContent>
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

            <div className="grid grid-cols-2 gap-2 mt-4 items-center">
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
                <label className="block text-sm font-medium mb-2">Facility Types</label>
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

              {/* Location Filter */}
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-medium mb-2">Locations</label>
                <UsersComboBox
                  comboBoxData={mappedLocation.map((location) => ({
                    name: location.name,
                    value: location.value,
                  }))}
                  value={selectedLocations}
                  onSelect={handleLocationChange}
                  multiple
                />
              </div>

              {/* Date Range Picker */}
              <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-medium mb-2">Date Range</label>
                <DateRangePicker value={selectedDateRange} onDateRangeChange={handleDateRangeChange} />
              </div>
            </div>

            {/* Report Type Selection */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Report Types</label>
                <UsersComboBox
                  comboBoxData={[
                    { name: "Inspection Report", value: "Inspection Report" },
                    { name: "Issue Report", value: "Issue Report" },
                    { name: "Maintenance Report", value: "Maintenance Report" },
                  ]}
                  value={selectedReportTypes}
                  onSelect={handleReportTypeChange}
                  multiple
                />
              </div>

              {/* Export Format Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Export Format</label>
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
            </div>

            <DialogFooter>
              <div className="flex justify-between w-full">
                <button
                  className="bg-red-500 text-white font-bold py-2 px-4 rounded"
                  onClick={handleReset}
                >
                  Reset
                </button>

                <Button
                variant="outline"
                className="border-[#D22779] text-[#D22779] rounded-lg"
                onClick={handleExport}
                disabled={exporting || selectedReportTypes.length === 0}
              >
                <span className="flex gap-2 justify-center">
                  <CustomIcons name="download" /> <span>Download</span>
                </span>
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
