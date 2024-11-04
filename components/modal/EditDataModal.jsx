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
  const [facilities, setFacilities] = useState([]);

  // Prepopulate form with selectedRow data if available
  useEffect(() => {
    if (selectedRow) {
      setFormData((prevData) => ({
        ...prevData,
        ...selectedRow,
      }));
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

  // Handle changes for ComboBox
  const handleComboBoxChange = (selectedValue, name) => {
    setFormData({
      ...formData,
      [name]: selectedValue,
    });
  };

  const formatSelectedFacilities = (selectedFacilities) => {
    if (selectedFacilities.length <= 2) {
      return selectedFacilities.map(
        (facility) =>
          facilities.find((opt) => opt.value === facility)?.name || facility
      );
    }
    const firstTwo = selectedFacilities
      .slice(0, 2)
      .map(
        (facility) =>
          facilities.find((opt) => opt.value === facility)?.name || facility
      );
    const remainingCount = selectedFacilities.length - 2;
    return [...firstTwo, `+${remainingCount}`];
  };

  const handleFacilityChange = (facilityValue) => {
    setFormData((prevData) => {
      const selectedFacilities = prevData.facility || [];
      const isSelected = selectedFacilities.includes(facilityValue);
      const updatedFacilities = isSelected
        ? selectedFacilities.filter((f) => f !== facilityValue)
        : [...selectedFacilities, facilityValue];

      return {
        ...prevData,
        facility: updatedFacilities,
      };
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
                ) : input.type === "combobox" && input.name === "facility" ? (
                  <div>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full h-12 justify-start text-sm"
                        >
                          {Array.isArray(formData["facilities"]) &&
                          formData["facilities"].length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {formatSelectedFacilities(
                                formData["facilities"]
                              ).map((facility, index) => (
                                <span
                                  key={index}
                                  className="border border-rose-500 px-2 py-1 rounded"
                                >
                                  {facility.name}{" "}
                                  {/* Access the name property */}
                                </span>
                              ))}
                            </div>
                          ) : (
                            "Select facility"
                          )}
                        </Button>
                      </PopoverTrigger>

                      <PopoverContent>
                        <Command>
                          <CommandInput placeholder="Search facilities..." />
                          <CommandList>
                            <CommandEmpty>No facilities found.</CommandEmpty>
                            <CommandGroup>
                              {Array.isArray(formData["facilities"]) ? (
                                formData["facilities"].map((facility) => (
                                  <CommandItem
                                    key={facility.value}
                                    onSelect={() => {
                                      const selected = formData[
                                        "facilities"
                                      ].includes(facility.value);
                                      const updatedFacilities = selected
                                        ? formData["facilities"].filter(
                                            (f) => f !== facility.value
                                          )
                                        : [
                                            ...formData["facilities"],
                                            facility.value,
                                          ];
                                      handleFacilityChange(
                                        index,
                                        updatedFacilities
                                      );
                                    }}
                                  >
                                    <div className="flex justify-between items-center w-full">
                                      {facility.name}{" "}
                                      {/* Ensure this is a string */}
                                      {formData[input.name].includes(
                                        facility.value
                                      ) && (
                                        <span className="text-rose-500">✔</span>
                                      )}
                                    </div>
                                  </CommandItem>
                                ))
                              ) : (
                                <p>No facilities available</p>
                              )}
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
                ) : // <ComboBox
                //   comboBoxData={input.comboBoxData}
                //   searchQuery={formData[input.name]}
                //   value={formData[input.name]} // Ensure the value is controlled
                //   onSelect={(selectedValue) =>
                //     handleComboBoxChange(selectedValue, input.name)
                //   }
                // />
                input.type === "textarea" ? (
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
