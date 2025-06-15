import React from "react";
import { Page, Document, Text, View, StyleSheet } from "@react-pdf/renderer";
import { PieChart, Pie, LineChart, Line } from "recharts";
import { Chart } from "react-pdf-charts";

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    padding: 30,
  },
  title: {
    fontSize: 18,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 12,
    marginBottom: 20,
  },
  chartContainer: {
    marginBottom: 20,
  },
  table: {
    display: "table",
    width: "100%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeader: {
    backgroundColor: "#f2f2f2",
    fontWeight: "bold",
    padding: 5,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
  },
  tableCell: {
    padding: 5,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
  },
});

// PDF Document Component
const PDFExportFile = ({ pieChartData, lineChartData, issues }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Title */}
      <Text style={styles.title}>
        Report for {selectedDateRange.from?.toLocaleDateString()} -{" "}
        {selectedDateRange.to?.toLocaleDateString()}
      </Text>
      <Text style={styles.subtitle}>Report generated on {new Date().toLocaleDateString()}</Text>

      {/* Pie Chart */}
      <View style={styles.chartContainer}>
        <Text>Issue Overview</Text>
        <Chart>
          <PieChart width={200} height={200}>
            <Pie
              data={pieChartData}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
            />
          </PieChart>
        </Chart>
      </View>

      {/* Line Chart */}
      <View style={styles.chartContainer}>
        <Text>Issue Status</Text>
        <Chart>
          <LineChart width={200} height={200} data={lineChartData}>
            <Line type="monotone" dataKey="value" stroke="#8884d8" />
          </LineChart>
        </Chart>
      </View>

      {/* Table */}
      <View style={styles.table}>
        {/* Table Header */}
        <View style={styles.tableRow}>
          <View style={[styles.tableHeader, { width: "30%" }]}>
            <Text>Issue ID</Text>
          </View>
          <View style={[styles.tableHeader, { width: "40%" }]}>
            <Text>Facility</Text>
          </View>
          <View style={[styles.tableHeader, { width: "30%" }]}>
            <Text>Status</Text>
          </View>
        </View>

        {/* Table Rows */}
        {issues.map((issue) => (
          <View style={styles.tableRow} key={issue.id}>
            <View style={[styles.tableCell, { width: "30%" }]}>
              <Text>{issue.serialNumber}</Text>
            </View>
            <View style={[styles.tableCell, { width: "40%" }]}>
              <Text>{issue.facility?.name || "N/A"}</Text>
            </View>
            <View style={[styles.tableCell, { width: "30%" }]}>
              <Text>{issue.status || "N/A"}</Text>
            </View>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);

export default PDFExportFile
