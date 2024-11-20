"use client";
import { useEffect } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/firebase";
import {
  doc,
  collection,
  where,
  query,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { toast } from "sonner";

const Page = () => {
  const [facilities, setFacilities] = useState([]);
  const [allAssignees, setAllAssignees] = useState([]);
  const [rowAssignees, setRowAssignees] = useState(
    Array.from({ length: 5 }, () => ({
      facilityType: null,
      assignees: [],
      selectedOptions: [],
    }))
  );
  const [selectedCategory, setSelectedCategory] = useState({
    value: "",
    label: "",
  });

  const facilityTypes = [
    { value: "branch", label: "Branch" },
    { value: "charge-station", label: "Charge Station" },
    { value: "swap-station", label: "Swap Station" },
    { value: "head-office", label: "Head Office" },
    { value: "cafe-one", label: "Cafe One" },
  ];
  const [escalationLevels, setEscalationLevels] = useState([
    { id: 1, delay: "Immediately", user: "" },
    { id: 2, delay: "After 3 hours", user: "" },
    { id: 3, delay: "After 6 hours", user: "" },
  ]);

  const addEscalationLevel = () => {
    const newLevel = {
      id: escalationLevels.length + 1,
      delay: "",
      user: "",
    };
    setEscalationLevels([...escalationLevels, newLevel]);
  };

  const [slaTarget, setSlaTarget] = useState({
    taskViewDays: "00",
    taskViewHours: "00",
    taskViewMinutes: "15",
    resolutionDays: "01",
    resolutionHours: "00",
    resolutionMinutes: "00",
  });

  const [reminder, setReminder] = useState({
    taskViewDays: "00",
    taskViewHours: "00",
    taskViewMinutes: "10",
    resolutionDays: "00",
    resolutionHours: "08",
    resolutionMinutes: "00",
  });

  const loadEscalations = async () => {
    try {
      if (!selectedCategory.value) {
        toast.error("Please select a category to load data.");
        return;
      }

      // Fetch the escalation data based on the selected category
      const escalationDoc = await getDoc(
        doc(db, "escalations", selectedCategory.value)
      );

      if (escalationDoc.exists()) {
        const escalationData = escalationDoc.data();

        // Set your state with the retrieved data
        setSlaTarget(escalationData.target || {});
        setReminder(escalationData.reminder || {});
        setEscalationLevels(escalationData.escalationLevels || []);
        setRowAssignees(
          escalationData.users.map((user) => ({
            facilityType: user.facilityType,
            selectedOptions: user.assignees.map(
              (assigneeId) =>
                allAssignees.find((a) => a.value === assigneeId) || {
                  value: assigneeId,
                  label: assigneeId,
                }
            ),
            assignees: allAssignees.filter((assignee) =>
              assignee.facilities.some(
                (facility) => facility.type === user.facilityType
              )
            ),
          }))
        );

        toast.success("Escalation data loaded successfully!");
      } else {
        console.error("No data found for the selected category.");
      }
    } catch (error) {
      console.error("Error loading escalations:", error);
      toast.error("Failed to load escalation data.");
    }
  };

  // Call loadEscalations whenever selectedCategory changes
  useEffect(() => {
    if (selectedCategory.value) {
      loadEscalations();
    }
  }, [selectedCategory]);

  const handleSlaChange = (field, value) => {
    setSlaTarget((prev) => ({ ...prev, [field]: value }));
  };

  const handleReminderChange = (field, value) => {
    setReminder((prev) => ({ ...prev, [field]: value }));
  };
  const rolesHierarchy = ["inspector", "supervisor", "admin"];

  useEffect(() => {
    const getAssignees = async () => {
      try {
        const q = query(
          collection(db, "invites"),
          where("role", "!=", "vendor")
        );
        const facilitySnapshot = await getDocs(collection(db, "facilities"));
        const facilityData = facilitySnapshot.docs.reduce((acc, doc) => {
          acc[doc.id] = { type: doc.data().type };
          return acc;
        }, {});

        const querySnapshot = await getDocs(q);
        const assigneesData = querySnapshot.docs.map((doc) => {
          const facilitiesWithTypes = (doc.data().facilities || []).map(
            (facilityId) => ({
              id: facilityId.name,
              type: facilityData[facilityId.value]?.type || "Unknown",
            })
          );

          return {
            value: doc.id,
            label: doc.data().name || doc.data().email,
            facilities: facilitiesWithTypes,
          };
        });

        setAllAssignees(assigneesData);
      } catch (error) {
        console.error("Error fetching assignees:", error);
      }
    };

    getAssignees();
  }, []);

  const updateRowFacilityType = (index, facilityType) => {
    console.log(`Updating row ${index} with facilityType: ${facilityType}`);
    const filteredAssignees = allAssignees.filter((assignee) =>
      assignee.facilities.some((facility) => facility.type === facilityType)
    );
    setRowAssignees((prevRowAssignees) => {
      const updatedRowAssignees = [...prevRowAssignees];
      updatedRowAssignees[index] = {
        ...updatedRowAssignees[index],
        facilityType,
        assignees: filteredAssignees,
      };
      console.log("Updated rowAssignees:", updatedRowAssignees);
      return updatedRowAssignees;
    });
  };

  const selectedTypes = rowAssignees
    .map((row) => row.facilityType)
    .filter((type) => type !== null);

  const toggleAssigneeSelection = (rowIndex, assignee) => {
    setRowAssignees((prevRowState) => {
      const newRowState = [...prevRowState];
      const row = newRowState[rowIndex];
      const selectedOptions = row.selectedOptions.some(
        (a) => a.value === assignee.value
      )
        ? row.selectedOptions.filter((a) => a.value !== assignee.value)
        : [...row.selectedOptions, assignee];
      newRowState[rowIndex] = { ...row, selectedOptions };
      return newRowState;
    });
  };

  const removeEscalationLevel = (id) => {
    // Filter out the level to be removed
    const updatedLevels = escalationLevels.filter((level) => level.id !== id);

    // Reassign IDs to be sequential starting from 1
    const reassignedLevels = updatedLevels.map((level, index) => ({
      ...level,
      id: index + 1, // Assign new sequential ID
    }));

    setEscalationLevels(reassignedLevels);
  };

  const updateEscalationLevel = (id, field, value) => {
    setEscalationLevels(
      escalationLevels.map((level) =>
        level.id === id ? { ...level, [field]: value } : level
      )
    );
  };

  const getAvailableRoles = (levelId) => {
    if (levelId === 1) return rolesHierarchy;
    if (levelId === 2) return rolesHierarchy.slice(1);
    if (levelId >= 3) return rolesHierarchy.slice(2);
  };

  const handleCategoryChange = (value) => {
    // Map the selected value to the corresponding label
    const labelMap = {
      buildingsSurroundings: "Buildings & Surroundings",
      equipmentsAppliances: "Equipments & Appliances",
      general: "General",
      healthSafetyEnvironment: "Health, Safety, & Environment",
      personnelAmbiance: "Personnel & Ambiance",
      security: "Security"
    };

    setSelectedCategory({
      value: value,
      label: labelMap[value] || "",
    });
  };

  const saveEscalations = async () => {
    try {
      if (!selectedCategory.value) {
        toast.error("Please select a category before saving.");
        return;
      }

      const escalationData = {
        category: selectedCategory,
        target: slaTarget,
        reminder,
        escalationLevels,
        users: rowAssignees.map((row) => ({
          facilityType: row.facilityType,
          assignees: row.selectedOptions.map((assignee) => assignee.value),
        })),
      };

      // Save the document in Firestore using the selectedCategory value as the document ID
      await setDoc(
        doc(collection(db, "escalations"), selectedCategory.value),
        escalationData
      );

      toast.success("Changes saved successfully!");
    } catch (error) {
      console.error("Error saving escalations:", error);
      toast.error("Failed to save changes.");
    }
  };

  return (
    <section>
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Select
              value={selectedCategory.value}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Categories</SelectLabel>
                  <SelectItem
                    value="healthSafetyEnvironment"
                    label="Health, Safety, & Environment"
                  >
                    Health, Safety, & Environment
                  </SelectItem>
                  <SelectItem
                    value="personnelAmbiance"
                    label="Personnel & Ambiance"
                  >
                    Personnel & Ambiance
                  </SelectItem>
                  <SelectItem
                    value="buildingsSurroundings"
                    label="Buildings & Surroundings"
                  >
                    Buildings & Surroundings
                  </SelectItem>
                  <SelectItem
                    value="equipmentsAppliances"
                    label="Equipments & Appliances"
                  >
                    Equipments & Appliances
                  </SelectItem>
                  <SelectItem value="general" label="General">
                    General
                  </SelectItem>
                  <SelectItem value="settings" label="Settings">
                    Settings
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="">
            <div className="flex justify-between md:justify-end gap-4">
              <Button
                className="bg-[#D22779]"
                size="xl"
                onClick={saveEscalations}
              >
                Save Changes
              </Button>
              <Button variant="outline" size="xl">
                Reset
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-6 mt-8">
          <div
            className={`${
              selectedCategory.label != "" ? "border rounded-lg p-4" : "hidden"
            }`}
          >
            <p className="text-xl font-bold capitalize">
              {selectedCategory.label}
            </p>
          </div>
        </div>

        <div className="space-y-6 mt-8">
          {/* SLA target section */}
          <div className="border rounded-lg">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold">SLA Target</h2>
              <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                Set and update the timeframe allowed for issue interaction and
                resolution.
              </p>
            </div>
            <div className="space-y-4 p-4">
              <div className="flex items-center space-x-4 text-sm">
                <Label>An assignee must open and view their task within</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={slaTarget.taskViewDays}
                  onChange={(e) =>
                    handleSlaChange("taskViewDays", e.target.value)
                  }
                />
                <Label>day(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={slaTarget.taskViewHours}
                  onChange={(e) =>
                    handleSlaChange("taskViewHours", e.target.value)
                  }
                />
                <Label>hour(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="15"
                  value={slaTarget.taskViewMinutes}
                  onChange={(e) =>
                    handleSlaChange("taskViewMinutes", e.target.value)
                  }
                />
                <Label>minute(s).</Label>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <Label>Resolution must be provided within</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="01"
                  value={slaTarget.resolutionDays}
                  onChange={(e) =>
                    handleSlaChange("resolutionDays", e.target.value)
                  }
                />
                <Label>day(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={slaTarget.resolutionHours}
                  onChange={(e) =>
                    handleSlaChange("resolutionHours", e.target.value)
                  }
                />
                <Label>hour(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={slaTarget.resolutionMinutes}
                  onChange={(e) =>
                    handleSlaChange("resolutionMinutes", e.target.value)
                  }
                />
                <Label>minute(s).</Label>
              </div>
            </div>
          </div>

          {/* Reminder section */}
          <div className="border rounded-lg">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold">Send a reminder</h2>
              <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                Decide when to notify users about tasks.
              </p>
            </div>
            <div className="space-y-4 p-4">
              <div className="flex items-center space-x-4 text-sm">
                <Label>
                  When the SLA for opening and viewing task is within
                </Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={reminder.taskViewDays}
                  onChange={(e) =>
                    handleReminderChange("taskViewDays", e.target.value)
                  }
                />
                <Label>day(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={reminder.taskViewHours}
                  onChange={(e) =>
                    handleReminderChange("taskViewHours", e.target.value)
                  }
                />
                <Label>hour(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="10"
                  value={reminder.taskViewMinutes}
                  onChange={(e) =>
                    handleReminderChange("taskViewMinutes", e.target.value)
                  }
                />
                <Label>minute(s)</Label>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <Label>When the SLA for task resolution is within</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={reminder.resolutionDays}
                  onChange={(e) =>
                    handleReminderChange("resolutionDays", e.target.value)
                  }
                />
                <Label>day(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="08"
                  value={reminder.resolutionHours}
                  onChange={(e) =>
                    handleReminderChange("resolutionHours", e.target.value)
                  }
                />
                <Label>hour(s)</Label>
                <Input
                  type="text"
                  className="w-10 h-10 p-2"
                  placeholder="00"
                  value={reminder.resolutionMinutes}
                  onChange={(e) =>
                    handleReminderChange("resolutionMinutes", e.target.value)
                  }
                />
                <Label>minute(s)</Label>
              </div>
            </div>
          </div>

          {/* Issues Resolution Assignment */}
          <div className="border rounded-lg">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold">Issue resolution assignment</h2>
              <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                Assign dedicated team members as default issue fixers for each
                facility type. They will be instantly notified of flagged issues
                in this category.
              </p>
            </div>
            <div className="p-4">
              <div className="flex flex-col space-x-4 mb-4">
                <div className="grid grid-rows-5 gap-4">
                  {rowAssignees.map((row, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-3 gap-4">
                      <div className="col-span-1">
                      <Select
  value={row.facilityType} // Bind the current value
  onValueChange={(value) => updateRowFacilityType(rowIndex, value)} // Update on change
>
  <SelectTrigger className="w-full max-w-xs">
    <SelectValue placeholder="Select facility type" />
  </SelectTrigger>
  <SelectContent>
    {facilityTypes.map((type) => (
      <SelectItem
        value={type.value}
        key={type.value}
        disabled={selectedTypes.includes(type.value)} // Prevent duplicate selection
      >
        {type.label}
      </SelectItem>
    ))}
  </SelectContent>
</Select>

                        {/* <Select
                          onValueChange={(value) => {
                            updateRowFacilityType(rowIndex, value);
                          }}
                        >
                          <SelectTrigger className="w-full max-w-xs">
                            <SelectValue placeholder="Select facility type" />
                          </SelectTrigger>
                          <SelectContent>
                            {facilityTypes.map((type) => (
                              <SelectItem
                                value={type.value}
                                key={type.value}
                                disabled={selectedTypes.includes(type.value)}
                              >
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select> */}
                      </div>

                      <div className="col-span-2">
                        <div>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-full h-12 justify-start text-sm"
                              >
                                {row.selectedOptions.length > 0 ? (
                                  <div className="flex gap-1">
                                    {row.selectedOptions
                                      .slice(0, 2)
                                      .map((option) => (
                                        <span
                                          key={option.value}
                                          className="border border-rose-500 px-2 py-1 rounded"
                                        >
                                          {option.label}
                                        </span>
                                      ))}
                                    {row.selectedOptions.length > 2 && (
                                      <span className="border border-rose-500 px-2 py-1 rounded">
                                        +{row.selectedOptions.length - 2}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  "Select users"
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent>
                              <Command>
                                <CommandInput placeholder="Search assignees..." />
                                <CommandList>
                                  {row.assignees.map((assignee) => (
                                    <CommandItem
                                      key={assignee.value}
                                      onSelect={() =>
                                        toggleAssigneeSelection(
                                          rowIndex,
                                          assignee
                                        )
                                      }
                                    >
                                      <div className="flex justify-between items-center w-full">
                                        {assignee.label}
                                        {row.selectedOptions.some(
                                          (option) =>
                                            option.value === assignee.value
                                        ) && (
                                          <span className="text-rose-500">
                                            ✔
                                          </span>
                                        )}
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Escalations section */}
          <div className="border rounded-lg">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold">Escalations</h2>
              <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                Configure what happens when SLA is violated
              </p>
            </div>
            <div className="p-4">
              <div className="border rounded-md p-4 mb-8">
                <p className="font-bold mb-2">Guideline</p>
                <ol className="text-sm mb-4 flex flex-col gap-2">
                  <li>
                    If an admin is selected on level 1, every user in subsequent
                    levels must also be an admin.
                  </li>
                  <li>
                    If a supervisor is selected on level 1, every user in
                    subsequent levels can only be supervisors and above.
                  </li>
                </ol>
              </div>

              {escalationLevels.map((level) => (
                <div key={level.id} className="flex flex-col space-x-4 mb-4">
                  <div className="flex justify-between items-center">
                    <Label className={level.id > 1 ? "" : "mb-4"}>
                      Level {level.id}
                    </Label>
                    {level.id > 1 && (
                      <Button
                        variant="ghost"
                        className="text-[#D22779]"
                        onClick={() => removeEscalationLevel(level.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                      <Select
                        value={level.delay}
                        onValueChange={(value) =>
                          updateEscalationLevel(level.id, "delay", value)
                        }
                      >
                        <SelectTrigger className="w-full max-w-xs">
                          <SelectValue placeholder="Select delay" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Immediately">
                            Immediately
                          </SelectItem>
                          <SelectItem value="After 3 hours">
                            After 3 hours
                          </SelectItem>
                          <SelectItem value="After 6 hours">
                            After 6 hours
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div key={level.id} className="col-span-2">
                      <Select
                        onValueChange={(value) =>
                          updateEscalationLevel(level.id, "user", value)
                        }
                        value={level.user}
                      >
                        <SelectTrigger className="w-full max-w-xs">
                          <SelectValue placeholder="Select role for escalation level" />
                        </SelectTrigger>
                        <SelectContent>
                          {getAvailableRoles(level.id).map((role) => (
                            <SelectItem key={role} value={role}>
                              {role.charAt(0).toUpperCase() + role.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
              <Button
                variant={"outline"}
                className="mt-4 border-[#D22779]"
                size="xl"
                onClick={addEscalationLevel}
              >
                + Add Escalation Level
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Page;
