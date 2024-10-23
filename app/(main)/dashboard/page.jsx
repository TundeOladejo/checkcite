"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IoAdd } from "react-icons/io5";
import { Skeleton } from "@/components/ui/skeleton";
import TableComponent from "@/components/TableComponent";

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "#2563eb",
  },
  mobile: {
    label: "Mobile",
    color: "#60a5fa",
  },
};

const Page = () => {
  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">Dashboard</p>
          <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
          Monitor inspection results, issue resolutions, and track operational health at a glance
          </p>
        </div>

        <div className="">
          <div className="flex justify-between md:justify-end gap-4">
            <div className="flex justify-between md:justify-end gap-4">
              <Button asChild variant="outline" className="border-[#D22779] text-[#D22779]" size="xl">
                <Link href="/users/add-user">
                  <IoAdd className="h-5 w-5" /> Export Data
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>


      {/* <div className="grid w-full grid-cols-1 mt-4 overflow-auto">
        {loading ? (
          <Skeleton className="w-full h-[400px] rounded" />
        ) : (
          <TableComponent
            dataHead={tableConfigs.inspections}
            dataRows={filteredData.inspections}
            dataFields={tableModalConfigs.inspectionsFields}
            inputs={adminUserConfigs}
            userRole={userRole}
            hasAction={userRole == "inspector"} // Disable actions for inspectors
            emptyStatusIcon=""
            emptyStatusTitle="You haven’t created inspections"
            emptyStatusDescription="All inspections you create can be seen and managed here."
          />
        )}
      </div> */}

      {/* <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="month"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
          <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
        </BarChart>
      </ChartContainer> */}
    </section>
  );
};

export default Page;
