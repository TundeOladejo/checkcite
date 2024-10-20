"use client";

import { useState } from 'react';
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
    setEscalationLevels(escalationLevels.filter((level) => level.id !== id));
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
      <div className="container max-w-sm md:max-w-full">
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
          <div className="p-6 border rounded-lg">
            <h2 className="text-xl font-bold">SLA Target</h2>
            <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500 mb-4">
              Add and manage user profiles, roles, and permissions.
            </p>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Label>An assignee must open and view their task within</Label>
                <Input type="text" className="w-10 h-10" placeholder="00" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10" placeholder="00" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10" placeholder="15" />
                <Label>minute(s).</Label>
              </div>
              <div className="flex items-center space-x-4">
                <Label>Resolution must be provided within</Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="01" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10" placeholder="00" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10" placeholder="00" />
                <Label>minute(s).</Label>
              </div>
            </div>
          </div>

          {/* Reminder section */}
          <div className="p-6 border rounded-lg">
            <h2 className="text-xl font-bold mb-4">Send a reminder</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Label>
                  When the SLA for opening and viewing task is within
                </Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="00" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="00" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="10" />
                <Label>minute(s)</Label>
              </div>
              <div className="flex items-center space-x-4">
                <Label>When the SLA for task resolution is within</Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="00" />
                <Label>day(s)</Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="08" />
                <Label>hour(s)</Label>
                <Input type="text" className="w-10 h-10 px-1" placeholder="00" />
                <Label>minute(s)</Label>
              </div>
            </div>
          </div>

          {/* Escalations section */}
          <div className="p-6 border rounded-lg">
            <h2 className="text-xl font-bold mb-4">Escalations</h2>
            <div>
              <p className="text-sm mb-4">
                If an admin is selected on level 1, every user in subsequent
                levels must also be an admin. If a supervisor is selected on
                level 1, every user in subsequent levels can only be supervisors
                and above.
              </p>
              {escalationLevels.map((level) => (
                <div
                  key={level.id}
                  className="flex items-center space-x-4 mb-4"
                >
                  <Label>Level {level.id}</Label>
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
                      <SelectItem value="Immediately">Immediately</SelectItem>
                      <SelectItem value="After 3 hours">
                        After 3 hours
                      </SelectItem>
                      <SelectItem value="After 6 hours">
                        After 6 hours
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={level.user}
                    onValueChange={(value) =>
                      updateEscalationLevel(level.id, "user", value)
                    }
                  >
                    <SelectTrigger className="w-full max-w-xs">
                      <SelectValue placeholder="Select user" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Supervisor">Supervisor</SelectItem>
                    </SelectContent>
                  </Select>
                  {level.id > 1 && (
                    <Button
                      variant="destructive"
                      onClick={() => removeEscalationLevel(level.id)}
                    >
                      Remove
                    </Button>
                  )}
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
