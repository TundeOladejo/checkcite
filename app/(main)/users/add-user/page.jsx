"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { IoAdd } from "react-icons/io5";
import { FiArrowLeft } from "react-icons/fi";
import { z } from "zod";
import { fetchFacilities } from "@/lib/fetchFacilities";
import { toast } from "sonner";

const inviteSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  role: z.string().min(1, { message: "Role is required" }),
  facility: z.array(z.string()),
});

const Page = () => {
  const router = useRouter();
  const [invites, setInvites] = useState([{ email: "", role: "", facility: [] }]);
  const [errors, setErrors] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(false);

  const roleOptions = [
    { value: "admin", label: "Admin" },
    { value: "supervisor", label: "Supervisor" },
    { value: "inspector", label: "Inspector" },
    { value: "handler", label: "Handler" },
  ];

  const handleInputChange = (index, field, value) => {
    const updatedInvites = [...invites];
    updatedInvites[index][field] = value;
    setInvites(updatedInvites);
  };

  const handleFacilityChange = (index, selectedFacilities) => {
    const updatedInvites = [...invites];
    updatedInvites[index].facility = selectedFacilities;
    setInvites(updatedInvites);
  };

    // Function to remove an invite row
  const handleRemoveInvite = (index) => {
    const updatedInvites = invites.filter((_, i) => i !== index);
    setInvites(updatedInvites);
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


    // Function to add a new invite row (max 10 rows)
  const handleAddInvite = () => {
    if (invites.length < 10) {
      setInvites([...invites, { email: "", role: "", facility: [] }]);
    }
  };

  const validateInvites = () => {
    const validationErrors = invites.map((invite, index) => {
      const result = inviteSchema.safeParse(invite);
      if (!result.success) {
        const errorMessages = result.error.issues.reduce((acc, issue) => {
          acc[issue.path[0]] = issue.message;
          return acc;
        }, {});
        return errorMessages;
      }
      return null;
    });

    setErrors(validationErrors);
    return validationErrors.every((err) => err === null);
  };

  const checkIfEmailExists = async (email) => {
    try {
      const user = await getAuth().getUserByEmail(email);
      return user ? true : false; // Return true if user exists
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        return false; // User does not exist
      }
      throw error; // Handle other potential errors
    }
  };

  const handleSubmit = async () => {
    const isValid = validateInvites();
  
    setLoading(true);
  
    if (isValid) {
      try {
        for (const invite of invites) {
          const facilityDetails = invite.facility.map((facilityValue) => {
            const facility = facilities.find(
              (opt) => opt.value === facilityValue
            );
            return { name: facility?.name, value: facilityValue };
          });
  
          // Generate a random password for the user
          const password = Math.random().toString(36).slice(-8);
  
          // Retrieve the organizationId from localStorage
          const data = localStorage.getItem("userData");
          const userData = JSON.parse(data);
          const organizationId = userData.organizationId;
          const organizationName = userData.organizationName;
          if (!organizationId) {
            toast.warning("Organization ID not found");
            return NextResponse.json(
              { error: "Organization ID not found" },
              { status: 400 }
            );
          }

          if (!organizationName) {
            toast.warning("Organization Name not found");
            return NextResponse.json(
              { error: "Organization Name not found" },
              { status: 400 }
            );
          }
  
          // Send email using API route
          await fetch("/api/send-invite", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: invite.email,
              password: password,
              role: invite.role,
              facilities: facilityDetails,
              organizationId: organizationId,
              organizationName: organizationName,
            }),
          });
        }
  
        toast.success("Invites saved and emails sent successfully!");
        setLoading(true);
        router.push("/users");
      } catch (error) {
        console.error("Error saving invites or sending emails:", error);
        toast.error("Error saving invites or sending emails");
      } finally {
        setLoading(false);
      }
    } else {
      console.log("Validation errors:", errors);
      setLoading(false);
    }
  };

  // const handleSubmit = async () => {
  //   const isValid = validateInvites();

  //   setLoading(true);

  //   if (isValid) {
  //     try {
  //       for (const invite of invites) {
  //         const facilityDetails = invite.facility.map((facilityValue) => {
  //           const facility = facilities.find(
  //             (opt) => opt.value === facilityValue
  //           );
  //           return { name: facility?.name, value: facilityValue };
  //         });
  //         // Generate a random password for the user
  //         const password = Math.random().toString(36).slice(-8);

  //         // Retrieve the organizationId from localStorage
  //         const data = localStorage.getItem("userData")
  //         const userData = JSON.parse(data);
  //         const organizationId = userData.organizationId;
  //         if (!organizationId) {
  //           toast.warning("Organization ID not found")
  //           return NextResponse.json(
  //             { error: "Organization ID not found" },
  //             { status: 400 }
  //           );
  //         }

  //         // Send email using API route
  //         await fetch('/api/send-invite', {
  //           method: 'POST',
  //           headers: {
  //             'Content-Type': 'application/json',
  //           },
  //           body: JSON.stringify({
  //             email: invite.email,
  //             password: password,
  //             role: invite.role,
  //             facilities: facilityDetails,
  //             organizationId: organizationId,
  //             organizationName: organizationName
  //           }),
  //         });
  //       }

  //       toast.success('Invites saved and emails sent successfully!');
  //       setLoading(true);
  //       router.push("/users");
  //     } catch (error) {
  //       toast.error('Error saving invites or sending emails:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   } else {
  //     console.log('Validation errors:', errors);
  //     setLoading(false);
  //   }

  //   setLoading(false);
  // };


  useEffect(() => {
    const loadData = async () => {
      try {
        const fetchedFacilities = await fetchFacilities();
        const facilityData = fetchedFacilities.map(doc => ({
          value: doc.id,
          name: doc.facilityName,
          type: doc.type,
          location: doc.location
        }));
        setFacilities(facilityData);
      } catch (error) {
        console.error("Error loading data", error);
      }
    };

    loadData();
  }, []);

  return (
    <section className="overflow-y-auto">
      <div id="tour1-step4" className="flex flex-col gap-4 md:flex-row justify-between">
        <div className="border-b md:border-b-0 pb-5 min-w-0 flex gap-4 items-center justify-between">
          <div className="md:hidden">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
              <FiArrowLeft className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-col">
            <p className="text-xl font-semibold leading-6 text-gray-900">
              Add User
            </p>
            <p className="hidden md:flex mt-1 truncate text-md leading-5 text-gray-500">
              Send up to 10 invite links at once.
            </p>
          </div>
        </div>

        <div className="hidden md:flex gap-4 justify-between">
          <Button
            className="bg-[#D22779] max-w-[109px] md:w-full"
            size="xl"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
                <span className="relative flex h-4 w-4 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                </span>
              ) : (
                "Submit"
              )}
          </Button>
        </div>
      </div>

      <div className="mt-5">
        {invites.map((invite, index) => (
          <div
            key={index}
            className="flex-col md:flex-row gap-2 mb-4 border-b md:border-b-0 pb-8 md:pb-0"
          >
            <div className="flex flex-col md:flex-row gap-4 items-center md:items-end">
              {/* Email Input */}
              <div className="w-full md:w-2/5 order-2 md:order-1">
                <label className="block text-sm font-medium text-gray-700">
                  Email <span className="text-[#D22779]">*</span>
                </label>
                <Input
                  type="email"
                  placeholder="Email"
                  value={invite.email}
                  onChange={(e) =>
                    handleInputChange(index, "email", e.target.value)
                  }
                  className="border p-2 rounded w-full text-sm"
                />
                {errors[index]?.email && (
                  <p className="text-red-500 text-sm">{errors[index]?.email}</p>
                )}
              </div>

              {/* Role Selection using Select */}
              <div className="w-full md:w-1/5 order-3 md:order-2">
                <label className="block text-sm font-medium text-gray-700">
                  Role <span className="text-[#D22779]">*</span>
                </label>
                <Select
                  value={invite.role}
                  onValueChange={(value) =>
                    handleInputChange(index, "role", value)
                  }
                >
                  <SelectTrigger className="border p-2 rounded w-full">
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors[index]?.role && (
                  <p className="text-red-500 text-sm">{errors[index]?.role}</p>
                )}
              </div>

              {/* Assign to Facility using Combobox */}
              <div className="w-full md:w-2/5 order-4 md:order-3">
                <label className="block text-sm font-medium text-gray-700">
                  Assign to Facility (optional)
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full h-12 justify-start text-sm"
                    >
                      {invite.facility.length > 0 ? (
                        <div className="flex gap-1">
                          {formatSelectedFacilities(invite.facility).map(
                            (name, value) => (
                              <span
                                key={value}
                                className="border border-rose-500 px-2 py-1  rounded"
                              >
                                {name}
                              </span>
                            )
                          )}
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
                          {facilities.map((facility) => (
                            <CommandItem
                              key={facility.value}
                              onSelect={() => {
                                const selected = invite.facility.includes(
                                  facility.value
                                );
                                const updatedFacilities = selected
                                  ? invite.facility.filter(
                                      (f) => f !== facility.value
                                    )
                                  : [...invite.facility, facility.value];
                                handleFacilityChange(index, updatedFacilities);
                              }}
                            >
                              <div className="flex justify-between items-center w-full">
                                {facility.name}
                                {invite.facility.includes(facility.value) && (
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

              {/* Remove button */}
              <div className="w-full md:w-auto order-1 md:order-4">
                <button
                  className="text-red-600 text-sm font-medium"
                  onClick={() => handleRemoveInvite(index)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}

        {invites.length < 10 && (
          <Button
            variant="outline"
            size="xl"
            className="mt-4 border-[#D22779] text-[#D22779]"
            onClick={handleAddInvite}
          >
            <span className="flex items-center">
              <IoAdd className="h-5 w-5" />{" "}
              {invites.length < 1 ? "Add New" : "Add Another"}
            </span>
          </Button>
        )}
      </div>

      <div className="flex md:hidden gap-4 justify-between mt-8">
        <Button
          className="bg-[#D22779] w-full"
          size="xl"
          onClick={handleSubmit}
        >
          Submit
        </Button>
      </div>
    </section>
  );
};

export default Page;
