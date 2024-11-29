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

const IssueAssignment = ({
  categories,
  filteredQuestions,
  filteredAssignees,
  categoryData,
  setCategoryData,
}) => {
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
                },
              ],
              selectedQuestions: [],
              selectedUser: "",
            }
          : item
      )
    );
  };

  const disabledQuestions = categoryData.flatMap((data) =>
    data?.savedEntries?.flatMap((entry) => entry?.questions) || []
  );

  const disabledUsers = categoryData.flatMap((data) =>
    data?.savedEntries?.map((entry) => entry?.user) || []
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
                <label className="block font-medium text-sm mb-1">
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
                <label className="block font-medium text-sm mb-1">
                  Select User:
                </label>
                <select
                  className="w-full h-12 px-3 py-2 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-0 focus:border-[#D22779]"
                  value={categoryData[index].selectedUser || ""}
                  onChange={(e) => handleUserChange(index, e.target.value)}
                >
                  <option value="">Select a User</option>
                  {filteredAssignees.map((u) => (
                    <option
                      key={u.value}
                      value={u.label}
                      disabled={disabledUsers.includes(u.label)}
                    >
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="bg-[#D22779] text-white px-4 py-2 rounded-md"
                onClick={() => handleSave(index, category.value)}
                disabled={
                  !categoryData[index].selectedQuestions.length ||
                  !categoryData[index].selectedUser
                }
              >
                Save
              </button>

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
