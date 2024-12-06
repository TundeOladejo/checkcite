"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const IssueAssignment = ({
  categories,
  filteredQuestions,
  filteredHandlers,
  filteredAssignees,
  categoryData,
  setCategoryData,
}) => {
  const [escalationLevels, setEscalationLevels] = useState([
    { id: 1, delay: "", user: "" },
    { id: 2, delay: "", user: "" },
    { id: 3, delay: "", user: "" },
  ]);

  const rolesHierarchy = ["inspector", "supervisor", "admin"];

  const addEscalationLevel = () => {
    const newLevel = {
      id: escalationLevels.length + 1,
      delay: "",
      user: "",
    };
    setEscalationLevels([...escalationLevels, newLevel]);
  };

  const removeEscalationLevel = (id) => {
    const updatedLevels = escalationLevels.filter((level) => level.id !== id);
    const reassignedLevels = updatedLevels.map((level, idx) => ({
      ...level,
      id: idx + 1,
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

  const handleQuestionChange = (categoryIndex, questions) => {
    setCategoryData((prevData) =>
      prevData.map((item, index) =>
        index === categoryIndex
          ? { ...item, selectedQuestions: questions }
          : item
      )
    );
  };

  const handleUserChange = (categoryIndex, user) => {
    setCategoryData((prevData) =>
      prevData.map((item, index) =>
        index === categoryIndex ? { ...item, selectedUser: user } : item
      )
    );
  };

  const isSaveDisabled = (index) => {
    const { selectedQuestions, selectedUser } = categoryData[index];
    if (!selectedQuestions.length || !selectedUser) return true;
  };

  const handleSave = (categoryIndex, categoryName) => {
    setCategoryData((prevData) =>
      prevData.map((item, index) =>
        index === categoryIndex
          ? {
              ...item,
              category: categoryName,
              savedEntries: [
                ...item.savedEntries,
                {
                  category: categoryName,
                  user: item.selectedUser,
                  questions: item.selectedQuestions,
                  escalations: escalationLevels,
                },
              ],
            }
          : item
      )
    );
  };

  const disabledQuestions = categoryData.flatMap(
    (data) => data?.savedEntries?.flatMap((entry) => entry?.questions) || []
  );

  const disabledHandlers = categoryData.flatMap(
    (data) => data?.savedEntries?.map((entry) => entry?.user) || []
  );

  const disabledUsers = categoryData.flatMap(
    (data) => data?.savedEntries?.map((entry) => entry?.escalations) || []
  );

  return (
    <div className="p-6 border rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Issue Resolution Assignment</h2>
      <p className="mb-6 text-gray-600">
        Assign dedicated team members to resolve issues for each category.
      </p>
      <Accordion type="single" collapsible>
        {categories.map((category, index) => (
          <AccordionItem key={index} value={category.value}>
            <AccordionTrigger className="p-4 bg-[#F1F2F3] hover:no-underline font-bold">
              {category.label}
            </AccordionTrigger>
            <AccordionContent className="p-4">
              <div className="mb-4">
                <label className="block font-bold text-sm mb-1">
                  Select Questions:
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="w-full px-4 py-2 border rounded-md text-left">
                      {categoryData[index].selectedQuestions.length > 0
                        ? `Selected (${categoryData[index].selectedQuestions.length})`
                        : "Select Questions"}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-2 border rounded-md shadow-lg">
                    <div className="max-h-48 overflow-y-auto">
                      {/* Select All Checkbox */}
                      <div className="flex items-center p-2">
                        <input
                          type="checkbox"
                          id="select-all"
                          checked={
                            categoryData[index].selectedQuestions.length ===
                            filteredQuestions[category.value]?.filter(
                              (q) => !disabledQuestions.includes(q.value)
                            ).length
                          }
                          onChange={(e) => {
                            const enabledQuestions =
                              filteredQuestions[category.value]
                                ?.filter(
                                  (q) => !disabledQuestions.includes(q.value)
                                )
                                .map((q) => q.value) || [];

                            if (e.target.checked) {
                              // Select all enabled questions
                              handleQuestionChange(index, enabledQuestions);
                            } else {
                              // Clear all selected questions
                              handleQuestionChange(index, []);
                            }
                          }}
                        />
                        <label htmlFor="select-all" className="ml-2">
                          Select All
                        </label>
                      </div>
                      {/* Individual Questions */}
                      {(filteredQuestions[category.value] || []).map((q) => {
                        const isDisabled = disabledQuestions.includes(q.value);
                        return (
                          <div
                            key={q.value}
                            className={`flex items-center p-2 ${
                              isDisabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              id={`q-${q.value}`}
                              value={q.value}
                              checked={categoryData[
                                index
                              ].selectedQuestions.includes(q.value)}
                              disabled={isDisabled}
                              onChange={(e) => {
                                if (isDisabled) return;
                                const selected = [
                                  ...categoryData[index].selectedQuestions,
                                ];
                                if (e.target.checked) {
                                  if (!selected.includes(q.value))
                                    selected.push(q.value);
                                } else {
                                  const idx = selected.indexOf(q.value);
                                  if (idx !== -1) selected.splice(idx, 1);
                                }
                                handleQuestionChange(index, selected);
                              }}
                            />
                            <label
                              htmlFor={`q-${q.value}`}
                              className={`ml-2 ${
                                isDisabled ? "cursor-not-allowed" : ""
                              }`}
                            >
                              {q.label}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="mb-4">
                <label className="block font-bold text-sm mb-1">
                  Select Handler:
                </label>
                <select
                  className="w-full h-12 px-3 py-2 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-0 focus:border-[#D22779]"
                  value={categoryData[index].selectedUser || ""}
                  onChange={(e) => handleUserChange(index, e.target.value)}
                >
                  <option value="">Select an handler</option>
                  {filteredHandlers.map((u) => (
                    <option
                      key={u.value}
                      value={u.label}
                      disabled={disabledHandlers.includes(u.label)}
                    >
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="py-4">
                  <h2 className="text-xl font-bold">Escalations</h2>
                  <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                    Configure what happens when SLA is violated
                  </p>
                </div>

                <div className="border rounded-md p-4 mb-8">
                  <p className="font-bold mb-2">Guideline</p>
                  <ol className="text-sm mb-4 flex flex-col gap-2">
                    <li>
                      If an admin is selected on level 1, every user in
                      subsequent levels must also be an admin.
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
                        <Input
                          type="number"
                          className="w-full max-w-xs"
                          placeholder="Enter delay in days"
                          min={1}
                          value={level.delay}
                          onChange={(e) =>
                            updateEscalationLevel(
                              level.id,
                              "delay",
                              e.target.value
                            )
                          }
                        />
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
                            {filteredAssignees.map((u) => (
                              <SelectItem
                                key={u.value}
                                value={u.label}
                                disabled={disabledUsers.includes(u.label)}
                              >
                                {u.label}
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
                  className="mt-2 mb-6 border-[#D22779]"
                  size="xl"
                  onClick={addEscalationLevel}
                >
                  + Add Escalation Level
                </Button>
              </div>

              <Button
                className="bg-[#D22779] text-white px-4 py-2 rounded-md"
                onClick={() => handleSave(index, category.value)}
                disabled={isSaveDisabled(index)}
              >
                Save
              </Button>

              <div className="my-4">
                <h4 className="text-lg font-semibold">Overview</h4>
                {categoryData[index].savedEntries.map((entry, idx) => (
                  <div key={idx} className="border rounded-md p-2 mt-2">
                    <p className="flex justify-end">
                      <button
                        className="mt-2 text-red-500 hover:underline text-sm"
                        onClick={() => {
                          setCategoryData((prevData) =>
                            prevData.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    savedEntries: item.savedEntries.filter(
                                      (_, entryIdx) => entryIdx !== idx
                                    ),
                                  }
                                : item
                            )
                          );
                        }}
                      >
                        Remove Entry
                      </button>
                    </p>
                    <div className="flex flex-col gap-1 mb-4">
                      <p className="font-bold">Handler </p>
                      <p className="text-sm">{entry.user}</p>
                    </div>

                    <div className="text-sm">
                      <p className="font-bold mb-2">Assigned Questions</p>
                      {entry.questions.map((question, qIdx) => (
                        <span
                          key={qIdx}
                          className="inline-flex items-center border rounded px-2 py-1 mr-1 mb-1 bg-gray-100"
                        >
                          {question}
                          <button
                            className="ml-2 text-red-500 hover:underline text-xs"
                            onClick={() => {
                              setCategoryData((prevData) =>
                                prevData.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        savedEntries: item.savedEntries.map(
                                          (e, entryIdx) =>
                                            entryIdx === idx
                                              ? {
                                                  ...e,
                                                  questions: e.questions.filter(
                                                    (q) => q !== question
                                                  ),
                                                }
                                              : e
                                        ),
                                      }
                                    : item
                                )
                              );
                            }}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="text-sm mt-4">
                      <p className="font-bold mb-2">Escalation Levels</p>
                      {entry.escalations?.map((escalation, escIdx) => (
                        <div
                          key={escIdx}
                          className="border rounded-md p-2 mt-2"
                        >
                          <div>
                            <p className="font-semibold mb-2 text-[#D22779]">
                              <span className="font-semibold">Level</span>{" "}
                              {escalation.id}{" "}
                            </p>
                            <p>
                              <span className="font-semibold">Delay</span> -{" "}
                              {escalation.delay} day(s),{" "}
                              <span className="font-semibold">Role</span> -{" "}
                              {escalation.user || "Not Assigned"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default IssueAssignment;
