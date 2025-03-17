import * as Select from "@radix-ui/react-select";
import { CheckIcon } from "@radix-ui/react-icons";
import { useState } from "react";

const MultiSelect = ({
  options,
  selectedValues,
  onValueChange,
  placeholder = "Select...",
}) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (value) => {
    const newSelectedValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value) // Deselect if already selected
      : [...selectedValues, value]; // Select if not already selected
    onValueChange(newSelectedValues);
  };

  return (
    <Select.Root open={open} onOpenChange={setOpen}>
      <Select.Trigger className="flex items-center justify-between w-full p-2 border rounded-md">
        <Select.Value placeholder={placeholder}>
          {selectedValues.length > 0
            ? selectedValues.join(", ")
            : placeholder}
        </Select.Value>
        <Select.Icon />
      </Select.Trigger>

      <Select.Content className="bg-white border rounded-md shadow-lg">
        <Select.Viewport>
          {options.map((option) => (
            <Select.Item
              key={option.value}
              value={option.value}
              className="flex items-center p-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleSelect(option.value)}
            >
              <Select.ItemIndicator className="mr-2">
                {selectedValues.includes(option.value) && (
                  <CheckIcon />
                )}
              </Select.ItemIndicator>
              <Select.ItemText>{option.label}</Select.ItemText>
            </Select.Item>
          ))}
        </Select.Viewport>
      </Select.Content>
    </Select.Root>
  );
};

export default MultiSelect;
