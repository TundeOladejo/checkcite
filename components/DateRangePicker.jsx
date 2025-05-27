import React, { useState } from "react";
import { setHours, setMinutes, setSeconds, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
// import { generateRecurringDates } from "@/components/GenerateRecurringDates";
import { GenerateRecurringDates } from "./GenerateRecurringDates";
import { toast } from "sonner";

const DateRangePicker = ({ value, onDateRangeChange, onGeneratedDates, className }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedMonthDay, setSelectedMonthDay] = useState([]);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false); // 🔐 Popover state

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    console.log(`Option clicked: ${option}`);

    if (option !== "Custom") {
      setSelectedDays([]);
    }
  };

  const handleDateRangeChange = (range) => {
    onDateRangeChange(range);
    if (range?.from) {
      const start = range.from;
      const end = range.to || range.from;
      generateAndPrintDates(start, end);
    }
  };

  const handleDaySelect = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const generateAndPrintDates = (start, end, repeatOption = selectedOption) => {
    const repeatType = repeatOption || "Everyday";
    const dates = GenerateRecurringDates(start, end, repeatType, {
      days:
        repeatType === "Custom"
          ? selectedDays
          : repeatType === "Once a Month"
            ? selectedMonthDay
            : [],
    });

    const formattedDates = dates.map((date) =>
      setSeconds(setMinutes(setHours(date, 9), 0), 0)
    );

    onGeneratedDates?.(formattedDates);

    console.log("Repeat Type:", repeatType);
    console.log("Start Date:", format(start, "yyyy-MM-dd"));
    console.log("End Date:", format(end, "yyyy-MM-dd"));

    dates.forEach((date) => {
      const dateAtNine = setSeconds(setMinutes(setHours(date, 9), 0), 0);
      const formatted1 = format(dateAtNine, "yyyy-MM-dd HH:mm:ss");
      const formatted2 = dateAtNine.toDateString();
      console.log(`${formatted1} | ${formatted2}`);
    });
  };

  return (
    <div className={cn("grid gap-2 text-sm", className)}>
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal px-2 h-10",
              !value?.from && "text-muted-foreground"
            )}
            onClick={() => setIsPopoverOpen(true)} // Open popover
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, "LLL dd, y")} - {format(value.to, "LLL dd, y")}
                </>
              ) : (
                format(value.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0 border-none bg-transparent shadow-none">
          <div className="flex flex-col md:flex-row gap-4 -mt-12">
            <div className="w-full md:flex-1 border rounded-md p-3 bg-white">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={value?.from}
                selected={value}
                onSelect={handleDateRangeChange}
                numberOfMonths={1}
              />
            </div>

            <div className="w-full md:w-[300px] border rounded-md p-3 bg-white relative">
              <h3 className="text-md font-semibold mb-2 text-gray-600">Repeat Inspection</h3>
              <div className="space-y-2">
                {["Everyday", "Every 2 weeks", "Once a Month", "Weekdays", "Custom"].map((option) => (
                  <Button
                    key={option}
                    onClick={() => handleOptionClick(option)}
                    className={`w-full flex justify-start px-4 py-2 rounded-md text-black ${selectedOption === option ? 'bg-[#f0b7d1]' : 'bg-transparent'} hover:bg-[#D22779] transition-colors duration-200`}
                    variant="ghost"
                  >
                    {option}
                  </Button>
                ))}
                <div className="flex justify-between mt-4 pt-4 space-x-2">
                  <Button
                    className="w-1/2 bg-gray-200 text-black hover:bg-gray-300"
                    onClick={() => {
                      //Just close the popover, no date generation
                      setIsPopoverOpen(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="w-1/2 bg-[#D22779] text-white hover:bg-[#b61b63]"
                    onClick={() => {
                      if (!value?.from) {
                        toast.error("No date selected!");
                        console.log("No date selected");
                        return;
                      }

                      const startDate = value.from;
                      const endDate = value.to || value.from;
                      const repeatType = selectedOption || "Everyday";

                      const dates = GenerateRecurringDates(startDate, endDate, repeatType, {
                        days:
                          repeatType === "Custom"
                            ? selectedDays
                            : repeatType === "Once a Month"
                              ? selectedMonthDay
                              : [],
                      });

                      const formattedDates = dates.map((date) =>
                        setSeconds(setMinutes(setHours(date, 9), 0), 0)
                      );

                      onGeneratedDates?.(formattedDates);

                      console.log("Repeat Type:", repeatType);
                      console.log("Start Date:", format(startDate, "yyyy-MM-dd"));
                      console.log("End Date:", format(endDate, "yyyy-MM-dd"));

                      dates.forEach((date) => {
                        const dateAtNine = setSeconds(setMinutes(setHours(date, 9), 0), 0);
                        const formatted1 = format(dateAtNine, "yyyy-MM-dd HH:mm:ss");
                        const formatted2 = dateAtNine.toDateString();
                        console.log(`${formatted1} | ${formatted2}`);
                      });

                      // ✅ Close the popover
                      setIsPopoverOpen(false);
                    }}
                  >
                    Done
                  </Button>
                </div>

              </div>

              {/* Monthly Day Selector */}
              {selectedOption === "Once a Month" && (
                <div className="absolute top-0 left-[80%] md:left-[240px] mt-2 w-[220px] border rounded-md p-3 bg-white shadow-lg z-10">
                  <h4 className="text-md font-semibold mb-2 text-gray-600">Monthly Settings</h4>
                  <p className="text-sm text-gray-500 mb-2">Choose day(s) of the month:</p>
                  <div className="grid grid-cols-4 gap-2 max-h-[200px] overflow-y-auto">
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                      <Button
                        key={day}
                        onClick={() => {
                          if (selectedMonthDay.includes(day)) {
                            setSelectedMonthDay(selectedMonthDay.filter(d => d !== day));
                          } else {
                            setSelectedMonthDay([...selectedMonthDay, day]);
                          }
                        }}
                        className={`text-sm px-2 py-1 rounded-md text-black transition ${selectedMonthDay.includes(day) ? 'bg-[#f0b7d1]' : 'hover:bg-[#D22779]'}`}
                        variant="ghost"
                      >
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Weekday Selector */}
              {selectedOption === "Custom" && (
                <div className="absolute top-0 left-[80%] md:left-[240px] mt-2 w-[220px] border rounded-md p-3 bg-white shadow-lg z-10">
                  <h4 className="text-md font-semibold mb-2 text-gray-600">Custom</h4>
                  <div className="space-y-2">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <Button
                        key={day}
                        onClick={() => handleDaySelect(day)}
                        className={`w-full flex justify-start px-4 py-2 rounded-md text-black ${selectedDays.includes(day) ? 'bg-[#f0b7d1]' : 'bg-transparent'} hover:bg-[#D22779] transition-colors duration-200`}
                        variant="ghost"
                      >
                        <span className="text-black">{day}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DateRangePicker;
