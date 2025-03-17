"use client";

import React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DateRangePicker({ value, onDateRangeChange, className }) {
  return (
    <div className={cn("grid gap-2 text-sm", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal px-2 h-12",
              !value?.from && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, "LLL dd, y")} -{" "}
                  {format(value.to, "LLL dd, y")}
                </>
              ) : (
                format(value.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto px-2" align="start">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={value?.from} // Set default month to the start date
            selected={value} // Pass the selected date range
            onSelect={onDateRangeChange} // Update the date range in the parent component
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
