"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FiArrowLeft } from "react-icons/fi";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FaPlus } from "react-icons/fa6";
import { RiDeleteBin6Line } from "react-icons/ri";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useRouter } from "next/navigation";

const formFields = [
  {
    label: "Facility",
    name: "facility",
    options: [
      { value: "1", label: "Facility 1" },
      { value: "2", label: "Facility 2" },
      { value: "3", label: "Facility 3" },
    ],
    placeholder: "Choose a facility",
  },
  {
    label: "Assignee",
    name: "assignee",
    options: [
      { value: "john", label: "John Doe" },
      { value: "jane", label: "Jane Smith" },
      { value: "alex", label: "Alex Johnson" },
    ],
    placeholder: "Choose a user",
  },
  {
    label: "Schedule",
    name: "schedule",
    options: [
      { value: "low", label: "Low" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
    ],
    placeholder: "Select priority",
  },
  {
    label: "Type",
    name: "type",
    options: [
      { value: "buildings-surroundings", label: "Buildings and Surroundings" },
      { value: "personnel-ambiance", label: "Personnel and Ambiance" },
      {
        value: "health-safety-environment",
        label: "Health, Safety, and Environment",
      },
      { value: "general", label: "General" },
      { value: "full-audit", label: "Full Audit" },
    ],
    placeholder: "Select an option",
  },
];

const Page = () => {
  const router = useRouter();
  const [formValues, setFormValues] = useState({
    facility: "",
    assignee: "",
    schedule: "",
    type: "",
  });
  const [entries, setEntries] = useState({
    "buildings-surroundings": [],
    "personnel-ambiance": [],
    "health-safety-environment": [],
    general: [],
  });
  const [questions, setQuestions] = useState({
    "buildings-surroundings": "",
    "personnel-ambiance": "",
    "health-safety-environment": "",
    general: "",
  });
  const [selectedAnswerTypes, setSelectedAnswerTypes] = useState({
    "buildings-surroundings": "",
    "personnel-ambiance": "",
    "health-safety-environment": "",
    general: "",
  });

  const answerTypes = ["Good Bad", "Yes No"];

  const handleAddEntry = (type) => {
    if (questions[type] && selectedAnswerTypes[type]) {
      const newEntry = {
        id: Date.now(),
        question: questions[type],
        answerType: selectedAnswerTypes[type],
        type,
      };
      setEntries((prevEntries) => ({
        ...prevEntries,
        [type]: [...prevEntries[type], newEntry],
      }));
      setQuestions((prevQuestions) => ({
        ...prevQuestions,
        [type]: "",
      }));
      setSelectedAnswerTypes((prev) => ({
        ...prev,
        [type]: "",
      }));
    }
  };

  const handleDeleteEntry = (id, type) => {
    setEntries((prevEntries) => ({
      ...prevEntries,
      [type]: prevEntries[type].filter((entry) => entry.id !== id),
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log(formValues, entries);
    router.push("/inspections/create-inspection");

    setFormValues({
      facility: "",
      assignee: "",
      schedule: "",
      type: "",
    });
    setEntries({
      "buildings-surroundings": [],
      "personnel-ambiance": [],
      "health-safety-environment": [],
      general: [],
    });
    setQuestions({
      "buildings-surroundings": "",
      "personnel-ambiance": "",
      "health-safety-environment": "",
      general: "",
    });
    setSelectedAnswerTypes({
      "buildings-surroundings": "",
      "personnel-ambiance": "",
      "health-safety-environment": "",
      general: "",
    });
  };

  // Determine which accordions to display based on the selected type
  const getVisibleTypes = (type) => {
    switch (type) {
      case "buildings-surroundings":
        return ["buildings-surroundings"];
      case "personnel-ambiance":
        return ["personnel-ambiance"];
      case "health-safety-environment":
        return ["health-safety-environment"];
      case "general":
        return ["general"];
      case "full-audit":
        return [
          "buildings-surroundings",
          "personnel-ambiance",
          "health-safety-environment",
          "general",
        ];
      default:
        return [];
    }
  };

  const visibleTypes = getVisibleTypes(formValues.type);

  return (
    <section className="overflow-y-auto">
      <div className="flex flex-col gap-4 md:flex-row justify-between">
        <div className="border-b md:border-b-0 min-w-0 flex gap-4 items-center justify-between">
          <div className="md:hidden">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
              <FiArrowLeft className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-col">
            <p className="text-xl font-semibold leading-6 text-gray-900">
              Create Inspection Checklist
            </p>
          </div>
        </div>
      </div>

      <form className="mt-8" onSubmit={handleSubmit}>
        <table className="table-auto w-full max-w-sm">
          <tbody>
            {formFields.map((field) => (
              <tr key={field.name} className="border rounded-lg">
                <td className="p-2 text-gray-700 text-sm font-medium w-1/3 bg-[#FCFCFC]">
                  {field.label}
                </td>
                <td className="px-2 w-2/3">
                  <Select
                    onValueChange={(value) =>
                      handleSelectChange(field.name, value)
                    }
                  >
                    <SelectTrigger className="border-none shadow-none">
                      <SelectValue placeholder={field.placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {formValues.type && (
          <div className="mt-8 border rounded-lg">
            <div className="flex p-4 bg-[#FCFCFC] rounded-lg">
            <p className="w-2/3">
              Questions
            </p>
            <p className="w-1/3">
              Answer Type
            </p>
            </div>


            <Accordion type="multiple">
              {visibleTypes.map(
                (
                  type // Only render the visible types
                ) => (
                  <AccordionItem key={type} value={type}>
                    <AccordionTrigger className="p-4 bg-[#F1F2F3] hover:no-underline font-bold">
                      {type.replace(/-/g, " ").toUpperCase()}
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableBody>
                          {entries[type].map((entry) => (
                            <TableRow key={entry.id} className="border-b">
                              <TableCell className="w-2/3 pl-4 border-r">
                                {entry.question}
                              </TableCell>
                              <TableCell className="w-1/3">
                                {entry.answerType
                                  .split(" ")
                                  .map((answer, index) => {
                                    const isGood =
                                      answer === "Good" || answer === "Yes";
                                    const isBad =
                                      answer === "Bad" || answer === "No";

                                    return (
                                      <span
                                        key={index}
                                        className={`${
                                          isGood
                                            ? "text-[#01B348] bg-[#F0FBF4] py-3 px-8 rounded-lg mr-3"
                                            : ""
                                        } ${
                                          isBad
                                            ? "text-[#D22727] bg-[#FCF2F7] py-3 px-8 rounded-lg"
                                            : ""
                                        }`}
                                      >
                                        {answer}
                                      </span>
                                    );
                                  })}
                              </TableCell>
                              <TableCell className="w-1/4">
                                <Button
                                  variant="outline"
                                  onClick={() =>
                                    handleDeleteEntry(entry.id, type)
                                  }
                                >
                                  <RiDeleteBin6Line className="text-red-600" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-2 mt-4 border-y">
                        <Input
                          type="text"
                          placeholder="Enter question"
                          className="border-none shadow-none"
                          value={questions[type]}
                          onChange={(e) =>
                            setQuestions((prev) => ({
                              ...prev,
                              [type]: e.target.value,
                            }))
                          }
                        />

                        <div className="border-s">
                          <Select
                            onValueChange={(value) =>
                              setSelectedAnswerTypes((prev) => ({
                                ...prev,
                                [type]: value,
                              }))
                            }
                          >
                            <SelectTrigger className="border-none shadow-none">
                              <SelectValue placeholder="Choose answer type" />
                            </SelectTrigger>
                            <SelectContent>
                              {answerTypes.map((answerType) => (
                                <SelectItem key={answerType} value={answerType}>
                                  {answerType}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="px-2 flex items-center">
                          <Button
                            onClick={() => handleAddEntry(type)}
                            disabled={
                              !questions[type] || !selectedAnswerTypes[type]
                            }
                          >
                            <FaPlus />
                          </Button>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )
              )}
            </Accordion>
          </div>
        )}

        {formValues.type && (
          <div className="flex justify-end mt-8">
            <Button asChild className="bg-[#D22779]" size="xl">
              <Link href="/inspections">Create Inspection</Link>
            </Button>
          </div>
        )}
      </form>
    </section>
  );
};

export default Page;
