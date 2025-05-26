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
  disableFuture = false,
  displayIcon = <CustomIcons name="calendar" />,
  disableDate,
  datePickerClass,
  placeholder = "Pick a date",
}) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const defaultDisabledFrom = new Date(today);
  defaultDisabledFrom.setDate(today.getDate() - 3);

  const dateObj = date ? new Date(date) : today;
  const displayDate = format(dateObj, "PPP");

  const handleDateChange = (selectedDate) => {
    const formattedDate = selectedDate
      ? format(selectedDate, "yyyy-MM-dd")
      : "";
    onChange(formattedDate);
  };

  return (
    <Popover>
      <PopoverTrigger asChild disabled={disableDate} className={datePickerClass}>
        <Button
          variant="outline"
          className={cn(
            "w-full flex justify-between items-center text-left font-normal border-none text-sm shadow-none"
          )}
        >
          {displayDate}
          {displayIcon}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date ? new Date(date) : today}
          disabled={(currentDate) => {
            const disableStart = disabledFrom || defaultDisabledFrom;
            return (
              (disableDate && disableDate(currentDate)) ||
              currentDate < disableStart ||
              (disableFuture && currentDate > today)
            );
          }}
          onSelect={handleDateChange}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
