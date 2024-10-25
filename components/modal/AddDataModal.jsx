// import React, { useState, useEffect } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { IoAdd } from "react-icons/io5";
// import { ComboBox } from "@/components/ComboBox";
// import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

// const AddDataModal = ({
//   dialogTitle,
//   dialogBtnTitle,
//   inputs = [],
//   onSubmit,
//   isSubmitting,
// }) => {
//   const [formData, setFormData] = useState({});
//   const [errors, setErrors] = useState({});
//   const [isOpen, setIsOpen] = useState(false);
//   const [uploading, setUploading] = useState(false);

//   useEffect(() => {
//     const initialData = inputs.reduce((acc, input) => {
//       acc[input.name] = input.value || "";
//       return acc;
//     }, {});
//     setFormData(initialData);
//   }, [inputs]);

//   const validate = () => {
//     const newErrors = {};
//     inputs.forEach((input) => {
//       if (!formData[input.name] && input.required) {
//         newErrors[input.name] = `${input.label} is required`;
//       }
//     });
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleChange = async (event) => {
//     const { name, value, type, files } = event.target;

//     // Handle file upload when the file input is selected
//     if (type === "file" && files[0]) {
//       const formData = new FormData();
//       formData.append("audio", files[0]);

//       setUploading(true); // Set uploading state

//       try {
//         const response = await fetch("/api/upload", {
//           method: "POST",
//           body: formData,
//         });

//         const data = await response.json();

//         if (data.url) {
//           setFormData({
//             ...formData,
//             [name]: data.url, // Store the Cloudinary URL in formData
//           });
//         }
//       } catch (error) {
//         console.error("Error uploading file:", error);
//       } finally {
//         setUploading(false); // Reset uploading state
//       }
//     } else {
//       setFormData({
//         ...formData,
//         [name]: value,
//       });
//     }
//   };

//   const handleComboBoxChange = (selectedValue, inputName) => {
//     setFormData((prevData) => ({
//       ...prevData,
//       [inputName]: selectedValue,
//     }));
//   };

//   const handleSubmit = (event) => {
//     event.preventDefault();
//     if (validate()) {
//       const updatedFormData = { ...formData };
//       onSubmit(updatedFormData);
//       setIsOpen(false);
//     }
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={setIsOpen}>
//       <DialogTrigger asChild>
//         <Button asChild className="bg-[#D22779] cursor-pointer" size="xl">
//           <span>
//             <IoAdd className="h-5 w-5" /> {dialogBtnTitle}
//           </span>
//         </Button>
//       </DialogTrigger>
//       <DialogContent className="sm:max-w-[400px] p-0">
//         <DialogHeader>
//           <DialogTitle className="border-b p-5">{dialogTitle}</DialogTitle>
//         </DialogHeader>
//         <form onSubmit={handleSubmit}>
//           <ScrollArea className="h-[500px] px-5 mb-4">
//             {inputs.map((input, index) => (
//               <div key={index}>
//                 <Label htmlFor={input.id}>{input.label}</Label>
//                 {input.type === "select" ? (
//                   <div className="my-2">
//                     <Select
//                       id={input.id}
//                       name={input.name}
//                       value={formData[input.name]}
//                       onValueChange={(value) =>
//                         handleChange({ target: { name: input.name, value } })
//                       }
//                     >
//                       <SelectTrigger className="">
//                         <SelectValue placeholder="Select an option" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {input.options.map((option, idx) => (
//                           <SelectItem key={idx} value={option.value}>
//                             {option.label}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                     {errors[input.name] && (
//                       <p className="text-red-500 text-sm">{errors[input.name]}</p>
//                     )}
//                   </div>
//                 ) : input.type === "combobox" ? (
//                   <ComboBox
//                     comboBoxData={input.comboBoxData}
//                     searchQuery={formData[input.name]}
//                     value={formData[input.name]}
//                     onSelect={(selectedValue) =>
//                       handleComboBoxChange(selectedValue, input.name)
//                     }
//                   />
//                 ) : input.type === "textarea" ? (
//                   <div className="my-2">
//                     <textarea
//                       id={input.id}
//                       name={input.name}
//                       rows={3}
//                       className="block w-full rounded-md border-0 py-1.5 px-2.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
//                       value={formData[input.name]}
//                       onChange={handleChange}
//                     />
//                     {errors[input.name] && (
//                       <p className="text-red-500 text-sm">{errors[input.name]}</p>
//                     )}
//                   </div>
//                 ) : input.type === "file" ? (
//                   <div className="my-2">
//                     <input
//                       type="file"
//                       id={input.id}
//                       name={input.name}
//                       accept="audio/*"
//                       className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
//                       onChange={handleChange}
//                       disabled={uploading}
//                     />
//                     {uploading && <p>Uploading file...</p>}
//                     {formData[input.name] && (
//                       <p className="text-green-500 text-sm">
//                         File uploaded successfully. URL: {formData[input.name]}
//                       </p>
//                     )}
//                     {errors[input.name] && (
//                       <p className="text-red-500 text-sm">{errors[input.name]}</p>
//                     )}
//                   </div>
//                 ) : (
//                   <div className="my-2">
//                     <Input
//                       type={input.type}
//                       id={input.id}
//                       name={input.name}
//                       className="text-sm"
//                       value={formData[input.name]}
//                       placeholder={input.placeholder}
//                       onChange={handleChange}
//                       disabled={input.isDisabled}
//                     />
//                     {errors[input.name] && (
//                       <p className="text-red-500 text-sm">{errors[input.name]}</p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             ))}

//             <Button type="submit" disabled={isSubmitting} className="w-full bg-[#D22779] text-white my-4">
//               {isSubmitting ? (
//                 <svg
//                   className="animate-spin h-5 w-5 text-white"
//                   xmlns="http://www.w3.org/2000/svg"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                 >
//                   <circle
//                     className="opacity-25"
//                     cx="12"
//                     cy="12"
//                     r="10"
//                     stroke="currentColor"
//                     strokeWidth="4"
//                   ></circle>
//                   <path
//                     className="opacity-75"
//                     fill="currentColor"
//                     d="M4 12a8 8 0 018-8v8h8a8 8 0 01-8 8 8 8 0 01-8-8z"
//                   ></path>
//                 </svg>
//               ) : (
//                 "Submit"
//               )}
//             </Button>
//             <Button type="button" variant="ghost" className="px-12 w-full text-[#D22779]" onClick={() => setIsOpen(false)}>
//               Cancel
//             </Button>
//           </ScrollArea>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default AddDataModal;


import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IoAdd } from "react-icons/io5";
import { ComboBox } from "@/components/ComboBox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const AddDataModal = ({
  dialogTitle,
  dialogBtnTitle,
  inputs = [],
  onSubmit,
  isSubmitting,
}) => {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true); // New state for button

  useEffect(() => {
    const initialData = inputs.reduce((acc, input) => {
      acc[input.name] = input.value || "";
      return acc;
    }, {});
    setFormData(initialData);
  }, [inputs]);

  useEffect(() => {
    // Check if all required fields are filled
    const allFieldsFilled = inputs.every((input) =>
      !input.required || (formData[input.name] && formData[input.name].trim() !== "")
    );
    setIsButtonDisabled(!allFieldsFilled); // Update button state based on field completion
  }, [formData, inputs]);

  const validate = () => {
    const newErrors = {};
    inputs.forEach((input) => {
      if (!formData[input.name] && input.required) {
        newErrors[input.name] = `${input.label} is required`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = async (event) => {
    const { name, value, type, files } = event.target;

    // Handle file upload when the file input is selected
    if (type === "file" && files[0]) {
      const formData = new FormData();
      formData.append("audio", files[0]);

      setUploading(true); // Set uploading state

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (data.url) {
          setFormData({
            ...formData,
            [name]: data.url, // Store the Cloudinary URL in formData
          });
        }
      } catch (error) {
        console.error("Error uploading file:", error);
      } finally {
        setUploading(false); // Reset uploading state
      }
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleComboBoxChange = (selectedValue, inputName) => {
    setFormData((prevData) => ({
      ...prevData,
      [inputName]: selectedValue,
    }));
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
      <DialogTrigger asChild>
        <Button asChild className="bg-[#D22779] cursor-pointer" size="xl">
          <span>
            <IoAdd className="h-5 w-5" /> {dialogBtnTitle}
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px] p-0">
        <DialogHeader>
          <DialogTitle className="border-b p-5">{dialogTitle}</DialogTitle>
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
                      value={formData[input.name]}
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
                      <p className="text-red-500 text-sm">{errors[input.name]}</p>
                    )}
                  </div>
                ) : input.type === "combobox" ? (
                  <ComboBox
                    comboBoxData={input.comboBoxData}
                    searchQuery={formData[input.name]}
                    value={formData[input.name]}
                    onSelect={(selectedValue) =>
                      handleComboBoxChange(selectedValue, input.name)
                    }
                  />
                ) : input.type === "textarea" ? (
                  <div className="my-2">
                    <textarea
                      id={input.id}
                      name={input.name}
                      rows={3}
                      className="block w-full rounded-md border-0 py-1.5 px-2.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      value={formData[input.name]}
                      onChange={handleChange}
                    />
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">{errors[input.name]}</p>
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
                      onChange={handleChange}
                      disabled={uploading}
                    />
                    {uploading && <p>Uploading file...</p>}
                    {formData[input.name] && (
                      <p className="text-green-500 text-sm">
                        File uploaded successfully. URL: {formData[input.name]}
                      </p>
                    )}
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">{errors[input.name]}</p>
                    )}
                  </div>
                ) : (
                  <div className="my-2">
                    <Input
                      type={input.type}
                      id={input.id}
                      name={input.name}
                      className="text-sm"
                      value={formData[input.name]}
                      placeholder={input.placeholder}
                      onChange={handleChange}
                      disabled={input.isDisabled}
                    />
                    {errors[input.name] && (
                      <p className="text-red-500 text-sm">{errors[input.name]}</p>
                    )}
                  </div>
                )}
              </div>
            ))}

            <Button
              type="submit"
              disabled={isSubmitting || isButtonDisabled} // Update the disabled condition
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
            <Button type="button" variant="ghost" className="px-12 w-full text-[#D22779]" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
          </ScrollArea>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddDataModal;
