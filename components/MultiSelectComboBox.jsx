import React from "react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const MultiSelectComboBox = ({
  data = [],
  selectedValues = [],
  onChange,
  placeholder = "Select options",
  error,
}) => {
  const toggleSelect = (value) => {
    const isSelected = selectedValues.includes(value);
    const updated = isSelected
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onChange(updated);
  };

  return (
    <div>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full h-12 justify-start text-sm"
          >
            {selectedValues.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {selectedValues.slice(0, 2).map((value) => (
                  <span
                    key={value}
                    className="border border-rose-500 px-2 py-1 rounded"
                  >
                    {data.find((option) => option.value === value)?.name}
                  </span>
                ))}
                {selectedValues.length > 2 && (
                  <span className="border border-rose-500 px-2 py-1 rounded">
                    +{selectedValues.length - 2}
                  </span>
                )}
              </div>
            ) : (
              placeholder
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent>
          <Command>
            <CommandInput placeholder="Search options..." />
            <CommandList>
              <CommandEmpty>No options found.</CommandEmpty>
              <CommandGroup>
                {data.map((option) => (
                  <CommandItem
                    key={option.value}
                    onSelect={() => toggleSelect(option.value)}
                  >
                    <div className="flex justify-between items-center w-full">
                      {option.name}
                      {selectedValues.includes(option.value) && (
                        <span className="text-rose-500">✔</span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default MultiSelectComboBox;
