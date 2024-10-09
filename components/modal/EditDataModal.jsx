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
    <Dialog open={isOpen} onOpenChange={setIsOpen} className="bg-transparent border-none border-separate rounded-lg">
      <DialogContent className="sm:max-w-[430px]  md:h-screen p-0 border-none rounded-lg">
        <div className="bg-white w-full max-w-lg mx-auto shadow-lg rounded-lg">
            <div className="relative bg-[#D22779] h-32 flex justify-center rounded-t-lg">
              <DialogClose asChild>
                <button
                  className="absolute top-4 right-4 text-white text-xl border rounded p-3"
                  aria-label="Close"
                >
                  <IoClose className="h-4 w-4"/>
                </button>
              </DialogClose>

              <div className="absolute -bottom-12 w-20 h-20 rounded-full bg-[#F9F9FA] overflow-hidden"></div>
            </div>

            <div className="mt-12 text-center p-4">
              {/* Make sure to access the correct fields of the selectedRow object */}
              <h2 className="text-xl font-bold">
                {selectedRow?.name?.name || "Name"}
              </h2>
              <p className="text-gray-600 text-sm">{selectedRow?.role || "Role"}</p>
            </div>

            <form onSubmit={handleSubmit}>
              <ScrollArea className="h-[500px] rounded-md p-5">
              <div className="border-t border-gray-200 my-8"></div>
                {inputs.map((input, index) => (
                  <div key={index} className="mb-4">
                    <Label htmlFor={input.id} className="text-[#4E5D6C]">{input.label}</Label>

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
      </DialogContent>
    </Dialog>
  );
};

export default EditDataModal;
