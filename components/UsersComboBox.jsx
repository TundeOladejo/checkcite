"use client";

import * as React from "react";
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

const UsersComboBox = ({
  comboBoxData,
  searchQuery,
  value,
  onSelect,
  multiple = false, // Add a `multiple` prop to enable multi-select
}) => {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState(searchQuery || "");

  // Add support for multiple selected values
  const handleSelect = (currentValue) => {
    if (multiple) {
      // Add or remove the selected value based on whether it's already selected
      const updatedValues = value.includes(currentValue)
        ? value.filter((v) => v !== currentValue)
        : [...value, currentValue];
      onSelect(updatedValues); // Send the updated list of selected values
    } else {
      onSelect(currentValue); // For single select, just select the value
      setOpen(false); // Close the dropdown
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between text-sm px-3"
          size="xl"
        >
          {value.length > 0
            ? value
                .map((selectedValue) => {
                  const selectedItem = comboBoxData.find(
                    (item) => item.name === selectedValue
                  );
                  return selectedItem ? selectedItem.name : "";
                })
                .join(", ") || "Select options..."
            : "Select options..."}
          <ChevronsUpDown className="h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput
            placeholder="Type to search ..."
            value={searchTerm}
            onValueChange={(value) => setSearchTerm(value)}
          />
          <CommandList>
            <CommandEmpty>No data found.</CommandEmpty>
            <CommandGroup>
              {comboBoxData
                .filter((item) =>
                  item?.name?.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((item) => (
                  <CommandItem
                    key={item.name}
                    value={item.name}
                    onSelect={() => handleSelect(item.name)}
                  >
                    <Check
                      className={cn(
                        "mr-2 p-0.5 rounded h-4 w-4",
                        value.includes(item.name)
                          ? "opacity-100 text-white bg-[#D22779]"
                          : "opacity-50 bg-slate-200 text-slate-200"
                      )}
                    />
                    {item.name}
                  </CommandItem>
                ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default UsersComboBox;
