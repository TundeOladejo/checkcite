import React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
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
            className="w-full h-12 justify-between text-sm px-3"
          >
            {selectedValues.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {selectedValues.slice(0, 1).map((value) => (
                  <span
                    key={value}
                    className="border border-rose-500 px-2 py-1 rounded"
                  >
                    {data.find((option) => option.value === value)?.name}
                  </span>
                ))}
                {selectedValues.length > 1 && (
                  <span className="border border-rose-500 px-2 py-1 rounded">
                    +{selectedValues.length - 1}
                  </span>
                )}
              </div>
            ) : (
              placeholder
            )}
            <ChevronsUpDown className="h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder="Search options..." />
            <CommandList>
              <CommandEmpty>No options found.</CommandEmpty>
              <CommandGroup>
                {data.map((option) => {
                  const isSelected = selectedValues.includes(option.value);
                  return (
                  <CommandItem
                    key={option.value}
                    value={option.name}
                    onSelect={() => toggleSelect(option.value)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 rounded",
                        isSelected
                          ? "opacity-100 text-white bg-[#D22779]"
                          : "opacity-50 bg-slate-200 text-slate-200 "
                      )}
                    />
                    {option.name}
                  </CommandItem>)
})}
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
