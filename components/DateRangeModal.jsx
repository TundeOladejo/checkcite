import React, { useState } from "react";
import { Button } from "@/components/ui/button"; // Assuming Button component exists
import { cn } from "@/lib/utils"; // Assuming cn utility exists

const DateRangeModal = ({ value, onDateRangeChange, className }) => {
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);

  // Handle option click
  const handleOptionClick = (option) => {
    setSelectedOption(option);
    if (option !== "Custom") {
      setSelectedDays([]); // Reset selected days if a non-custom option is clicked
    }
  };

  // Handle custom day selection
  const handleDaySelect = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day)); // Remove day if already selected
    } else {
      setSelectedDays([...selectedDays, day]); // Add day to selection
    }
  };

  return (
    <div className={cn("grid gap-2 text-sm", className)}>
      {/* Popover Trigger */}
      <div className="w-full">
        <div className="space-y-2 text-left">
          {["Everyday", "Every week", "Every 2 weeks", "Every Month", "Weekdays", "One-off", "Custom"].map(
            (option) => (
              <Button
                key={option}
                variant="outline"
                className={cn(
                  "w-full text-left",
                  selectedOption === option ? "bg-red-300" : "bg-transparent"
                )}
                onClick={() => handleOptionClick(option)} // Track click event
              >
                {option}
              </Button>
            )
          )}
        </div>
      </div>

      {/* If "Custom" is selected, show the custom days card */}
      {selectedOption === "Custom" && (
        <div className="flex gap-4 mt-4">
          {/* Custom Days Card */}
          <div className="w-[200px] border rounded-md p-3 bg-[#D22779]">
            <h3 className="text-lg font-semibold mb-2">Custom</h3>
            <div className="grid grid-cols-7 gap-2">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <Button
                  key={day}
                  onClick={() => handleDaySelect(day)}
                  variant={selectedDays.includes(day) ? "outline" : "default"}
                  className="w-full"
                >
                  {day}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangeModal;
