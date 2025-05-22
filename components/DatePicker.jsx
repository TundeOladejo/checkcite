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

const DatePicker = ({
  date,
  onChange,
  disabledFrom,
  displayIcon = <CustomIcons name="calendar" />,
  disableDate,
  datePickerClass,
  placeholder = "Pick a date",
}) => {
  // Ensure date is a Date object
  const dateObj = date instanceof Date ? date : new Date(date);

  // Format date for display
  const displayDate = date ? format(dateObj, "PPP") : placeholder;

  const handleDateChange = (selectedDate) => {
    const formattedDate = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
    onChange(formattedDate);
  };

  const defaultDisabledFrom = new Date();
  defaultDisabledFrom.setHours(0, 0, 0, 0);

  return (
    <Popover>
      <PopoverTrigger asChild disabled={disableDate} className={datePickerClass}>
        <Button
          variant={"outline"}
          className={cn(
            "w-full flex justify-between items-center text-left font-normal border-none text-sm shadow-none",
            !date && "text-muted-foreground"
          )}
        >
          {displayDate}
          {displayIcon}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date ? new Date(date) : undefined}
          disabled={(date) =>
            disableDate
              ? disableDate(date)
              : date < (disabledFrom || defaultDisabledFrom)
          }
          onSelect={handleDateChange}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
