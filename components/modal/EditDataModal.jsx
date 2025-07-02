import React, { useState, useEffect } from "react";
import { z } from "zod"; // Import Zod for validation
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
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
import { ComboBox } from "@/components/ComboBox";

// Define a Zod schema based on your inputs
const createValidationSchema = (inputs) => {
  const schemaShape = {};

  inputs.forEach((input) => {
    if (input.required) {
      schemaShape[input.name] = z
        .string()
        .nonempty(`${input.label} is required`);
    } else {
      schemaShape[input.name] = z.string().optional();
    }
  });

  return z.object(schemaShape);
};

const EditDataModal = ({
  dialogBtnTitle,
  inputs = [],
  isOpen,
  setIsOpen,
  isSubmitting,
  selectedRow,
  onSubmit,
}) => {
  // Initialize formData with empty strings for all inputs
  const [formData, setFormData] = useState(() =>
    inputs.reduce((acc, input) => {
      acc[input.name] = ""; // Initialize each form field as an empty string
      return acc;
    }, {})
  );
  const [errors, setErrors] = useState({});
  const [selectedOptions, setSelectedOptions] = useState([]);

  // Prepopulate form with selectedRow data if available
  useEffect(() => {
    if (selectedRow) {
      setFormData((prevData) => ({
        ...prevData,
        ...selectedRow,
      }));

      // Set selectedOptions from selectedRow.facilities or selectedRow.location
      if (selectedRow.facilities) {
        const initialSelected = selectedRow.facilities.map((f) => f.value);
        setSelectedOptions(initialSelected);
      } else if (selectedRow.location) {
        const initialSelected = selectedRow.location.map((l) => l.value);
        setSelectedOptions(initialSelected);
      }
    }
  }, [selectedRow]);


  // Validate using Zod schema
  const validate = () => {
    const schema = createValidationSchema(inputs);
    try {
      schema.parse(formData); // Validate form data
      setErrors({}); // Clear previous errors if validation passes
      return true; // Valid
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.errors.reduce((acc, issue) => {
          acc[issue.path[0]] = issue.message; // Map field name to error message
          return acc;
        }, {});
        setErrors(fieldErrors);
      }
      return false; // Invalid
    }
  };

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value || "", // Ensure no undefined value
    });
  };

  // Handle file changes
  const handleFileChange = (event) => {
    const { name, files } = event.target;
    const file = files[0];

    setFormData({
      ...formData,
      [name]: URL.createObjectURL(file),
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (validate()) {
      const updatedFormData = { ...formData };
      onSubmit(updatedFormData);

      // Reset form data and selections
      setFormData(() =>
        inputs.reduce((acc, input) => {
          acc[input.name] = ""; // reset all to empty
          return acc;
        }, {})
      );
      setSelectedOptions([]); // Clear combo box selection

      setErrors({});
      setIsOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[400px] p-0">
        <DialogHeader>
          <DialogTitle className="border-b p-5">{dialogBtnTitle}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <ScrollArea className="h-[500px] px-5 mb-4">
            {inputs.map((input, index) => (
              <div key={index}>
                <Label htmlFor={input.id}>{input.label}</Label>
                {input.type === "select" ? (
                  <div className="my-2">
                    <Select
                      id={input.id}
                      name={input.name}
                      value={formData[input.name]} // Ensure the value is controlled
                      onValueChange={(value) =>
                        handleChange({ target: { name: input.name, value } })
                      }
                    >
                      <SelectTrigger className="">
                        <SelectValue placeholder="Select an option" />
                      </SelectTrigger>
                      <SelectContent>
                        {input.options.map((option, idx) => (
                          <SelectItem key={idx} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">
                        {errors[input.name]}
                      </p>
                    )}
                  </div>
                ) : input.type === "combobox" && input.name === "facility" || input.name === "location" ? (
                  <div>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full h-auto justify-start text-sm"
                        >
                          {selectedOptions.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {selectedOptions.slice(0, 2).map((value) => (
                                <span
                                  key={value}
                                  className="border border-rose-500 px-2 py-1 rounded"
                                >
                                  {
                                    input.comboBoxData.find(
                                      (option) => option.value === value
                                    )?.name
                                  }
                                </span>
                              ))}
                              {selectedOptions.length > 2 && (
                                <span className="border border-rose-500 px-2 py-1 rounded">
                                  +{selectedOptions.length - 2}
                                </span>
                              )}
                            </div>
                          ) : (
                            "Select options"
                          )}
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent>
                        <Command>
                          <CommandInput placeholder="Search options..." />
                          <CommandList>
                            <CommandEmpty>No options found.</CommandEmpty>
                            <CommandGroup>
                              {input.comboBoxData.map((option) => (
                                <CommandItem
                                  key={option.value}
                                  onSelect={() => {
                                    const isSelected = selectedOptions.includes(
                                      option.value
                                    );
                                    const updatedOptions = isSelected
                                      ? selectedOptions.filter(
                                          (value) => value !== option.value
                                        )
                                      : [...selectedOptions, option.value];
                                    const facilityDetails = updatedOptions.map(
                                      (facilityValue) => {
                                        const facility =
                                          input.comboBoxData.find(
                                            (opt) => opt.value === facilityValue
                                          );
                                        return {
                                          name: facility?.name,
                                          value: facilityValue,
                                        };
                                      }
                                    );
                                    setSelectedOptions(updatedOptions);
                                    setFormData({
                                      ...formData,
                                      ["facilities"]: facilityDetails,
                                    });
                                  }}
                                >
                                  <div className="flex justify-between items-center w-full">
                                    {option.name}
                                    {selectedOptions.includes(option.value) && (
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

                    {errors[index]?.facility && (
                      <p className="text-red-500 text-sm">
                        {errors[index]?.facility}
                      </p>
                    )}
                  </div>
                ) : input.type === "textarea" ? (
                  <div className="my-2">
                    <textarea
                      id={input.id}
                      name={input.name}
                      rows={3}
                      className="block w-full rounded-md border-0 py-1.5 px-2.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      value={formData[input.name]} // Ensure the value is controlled
                      onChange={handleChange}
                    />
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">
                        {errors[input.name]}
                      </p>
                    )}
                  </div>
                ) : input.type === "file" ? (
                  <div className="my-2">
                    <input
                      type="file"
                      id={input.id}
                      name={input.name}
                      accept="audio/*"
                      className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                      onChange={handleFileChange}
                    />
                    {formData[input.name] && (
                      <p className="text-green-500 text-sm">
                        File uploaded successfully. URL: {formData[input.name]}
                      </p>
                    )}
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">
                        {errors[input.name]}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="my-2">
                    <Input
                      type={input.type}
                      id={input.id}
                      name={input.name}
                      className="text-sm"
                      value={formData[input.name]} // Ensure the value is controlled
                      placeholder={input.placeholder}
                      onChange={handleChange}
                      disabled={input.isDisabled || input.name === "email"}
                    />
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">
                        {errors[input.name]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#D22779] text-white my-4"
            >
              {isSubmitting ? (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8h8a8 8 0 01-8 8 8 8 0 01-8-8z"
                  ></path>
                </svg>
              ) : (
                "Submit"
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="px-12 w-full text-[#D22779]"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
          </ScrollArea>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDataModal;
