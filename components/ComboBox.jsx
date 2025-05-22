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

export function ComboBox({
  comboBoxData,
  displayIcon = <ChevronsUpDown className="h-4 w-4 opacity-50" />,
  searchQuery,
  value,
  onSelect,
  searchBoxDisable = false,
  placeholder = "Select an option",
}) {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState(searchQuery || "");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild className="my-2">
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between text-sm px-3"
          size="xl"
          disabled={searchBoxDisable}
        >
          {value
            ? comboBoxData.find((item) => item.name === value)?.name
            : placeholder}
          {displayIcon}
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
              {comboBoxData.map((item) => (
                <CommandItem
                  key={item.name}
                  value={item.name}
                  onSelect={(currentValue) => {
                    onSelect(currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 p-0.5 rounded h-4 w-4  ",
                      value === item.name
                        ? "opacity-100 text-white bg-[#D22779]"
                        : "opacity-50 bg-slate-200 text-slate-200 "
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
}
