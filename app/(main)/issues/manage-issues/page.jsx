"use client";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Page = () => {
  const facilityTypes =  [
    { value: "branch", label: "Branch" },
    { value: "charge-station", label: "Charge Station" },
    { value: "swap-station", label: "Swap Station" },
    { value: "head-office", label: "Head Office" },
    { value: "cafe-one", label: "Cafe One" },
  ]
  const [resolutionLevels, setResolutionLevels] = useState([
    { type: "Branch" },
    { type: "Charge Station" },
    { type: "Swap Station" },
    { type: "Head Office" },
    { type: "Cafe One" },
  ]);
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

  return (
    <section>
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Select>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Categories</SelectLabel>
                  <SelectItem value="healthSafetyEnvironment">
                    Health, Safety, & environment{" "}
                  </SelectItem>
                  <SelectItem value="personnelAmbiance">
                    Personnel & Ambiance
                  </SelectItem>
                  <SelectItem value="buildingsSurroundings">
                    Buildings & Surroundings
                  </SelectItem>
                  <SelectItem value="equipmentsAppliances">
                    Equipments & Appliances
                  </SelectItem>
                  <SelectItem value="general">General</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="">
            <div className="flex justify-between md:justify-end gap-4">
              <Button className="bg-[#D22779]" size="xl">
                Save Changes
              </Button>
              <Button variant="outline" size="xl">
                Reset
              </Button>
            </div>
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
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="15" />
                <Label>minute(s).</Label>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <Label>Resolution must be provided within</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="01" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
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
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="10" />
                <Label>minute(s)</Label>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <Label>When the SLA for task resolution is within</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="08" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10 p-2" placeholder="00" />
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
              {resolutionLevels.map((level) => (
                <div key={level.id} className="flex flex-col space-x-4 mb-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                      <Select
                        value={level.delay}
                        onValueChange={(value) =>
                          updateEscalationLevel(level.id, "delay", value)
                        }
                      >
                        <SelectTrigger className="w-full max-w-xs">
                          <SelectValue placeholder="Select facility type" />
                        </SelectTrigger>
                        <SelectContent>
                          {facilityTypes.map((type, index) => (
                            <SelectItem value={type.value} key={index}>
                            {type.label}
                          </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-2">
                      <Select
                        value={level.user}
                        onValueChange={(value) =>
                          updateEscalationLevel(level.id, "user", value)
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select user" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="supervisor">Supervisor</SelectItem>
                          <SelectItem value="inspector">Inspector</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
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

                    <div className="col-span-2">
                      <Select
                        value={level.user}
                        onValueChange={(value) =>
                          updateEscalationLevel(level.id, "user", value)
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select user" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Admin">Admin</SelectItem>
                          <SelectItem value="Supervisor">Supervisor</SelectItem>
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
