"use client"

import * as React from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import CustomIcons from "@/components/CustomIcons";

const DatePicker = ({ date, onChange, disableDate, datePickerClass }) => {
  // Ensure date is a Date object
  const dateObj = date instanceof Date ? date : new Date(date);

  // Format date for display
  const displayDate = date ? format(dateObj, "PPP") : "Pick a date";

  const handleDateChange = (selectedDate) => {
    // Convert the selectedDate to string if it's a Date object
    const formattedDate = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
    onChange(formattedDate);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Popover>
      <PopoverTrigger asChild disabled={disableDate} className={datePickerClass} >
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-between text-left font-normal border-none text-sm shadow-none",
            !date && "text-muted-foreground"
          )}
        >
          {displayDate}
          <CustomIcons name="calendar" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date ? new Date(date) : undefined}
          disabled={(date) =>
            date < today
          }
          onSelect={handleDateChange}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
