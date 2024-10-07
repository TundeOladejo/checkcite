import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IoClose } from "react-icons/io5";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

const EditDataModal = ({
  dialogBtnTitle,
  inputs = [],
  isOpen,
  setIsOpen,
  isSubmitting,
  selectedRow,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({});

  // Prepopulate form with selectedRow data
  useEffect(() => {
    if (selectedRow) {
      setFormData(selectedRow);
    }
  }, [selectedRow]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSelectChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formData); // Submits updated data back to parent
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{dialogBtnTitle}</DialogTitle>
          <DialogDescription>
            Make changes to the record here. Click save when done.
          </DialogDescription>
        </DialogHeader>

        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white w-full max-w-lg mx-auto shadow-lg">
            <div className="relative bg-[#D22779] h-32 flex justify-center">
              <DialogClose asChild>
                <button
                  className="absolute top-4 right-4 text-white text-xl"
                  aria-label="Close"
                >
                  <IoClose />
                </button>
              </DialogClose>

              <div className="absolute -bottom-12 w-24 h-24 rounded-full bg-gray-200 border-4 overflow-hidden"></div>
            </div>

            <div className="mt-12 text-center p-4">
              {/* Make sure to access the correct fields of the selectedRow object */}
              <h2 className="text-2xl font-bold">
                {selectedRow?.name?.name || "Name"}
              </h2>
              <p className="text-gray-600">{selectedRow?.role || "Role"}</p>
            </div>

            <div className="border-t border-gray-200 my-4"></div>

            <form onSubmit={handleSubmit}>
              <ScrollArea className="h-[400px] rounded-md p-5">
                {inputs.map((input, index) => (
                  <div key={index} className="mb-4">
                    <Label htmlFor={input.id}>{input.label}</Label>

                    {input.type === "textarea" ? (
                      <textarea
                        id={input.id}
                        name={input.name}
                        rows={3}
                        className="block w-full rounded-md border-0 py-1.5 px-2.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:outline-none sm:text-sm sm:leading-6"
                        value={formData[input.name] || ""}
                        onChange={handleChange}
                      />
                    ) : input.type === "email" ? (
                      <Input
                        type="email"
                        id="email"
                        name="email"
                        value={formData[input.name] || ""}
                        onChange={handleChange}
                        className="focus:outline-none"
                      />
                    ) : input.type === "select" ? (
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange(input.name, value)
                        }
                        value={formData[input.name] || ""} // Set the selected value
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select an option" />
                        </SelectTrigger>
                        <SelectContent>
                          {input.options.map((option, optionIndex) => (
                            <SelectItem key={optionIndex} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        type={input.type}
                        id={input.id}
                        name={input.name}
                        className="focus:outline-none"
                        value={formData[input.name] || ""}
                        onChange={handleChange}
                      />
                    )}
                  </div>
                ))}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#D22779]"
                  size="xl"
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
                    "Save Changes"
                  )}
                </Button>
              </ScrollArea>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditDataModal;
