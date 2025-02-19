"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
import DatePicker from "@/components/DatePicker";
import { fetchFacilities } from "@/lib/fetchFacilities";
import { db } from "@/lib/firebase";
import {
  arrayUnion,
  arrayRemove,
  doc,
  collection,
  query,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  orderBy,
  onSnapshot,
  limit,
} from "firebase/firestore";
import { toast } from "sonner";
import checklists from "@/components/QuestionsBank";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchAssignees } from "@/lib/fetchAssignees";

const formFields = [
  {
    label: "Facility",
    name: "facility",
    placeholder: "Choose a facility",
  },
  {
    label: "Type",
    name: "type",
  },
  {
    label: "Assignee",
    name: "assignee",
    placeholder: "Choose a user",
  },
  {
    label: "Schedule",
    name: "schedule",
  },
  {
    label: "Category",
    name: "category",
    options: [
      {
        value: "health,-safety,-&-environment",
        label: "Health, Safety, & Environment",
      },
      { value: "security", label: "Security" },
      { value: "buildings-&-surroundings", label: "Buildings & Surroundings" },
      { value: "equipment-&-appliances", label: "Equipment & Appliances" },
      { value: "personnel-&-ambience", label: "Personnel & Ambience" },
      { value: "general", label: "General" },
      { value: "full-audit", label: "Full Audit" },
    ],
    placeholder: "Select an option",
  },
];

const Page = () => {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CreateInspection />
    </Suspense>
  );
};

const CreateInspection = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [createdDocExists, setCreatedDocExists] = useState(null);
  const [selectedFacilityType, setSelectedFacilityType] = useState(null);
  const [facilityName, setFacilityName] = useState(null); 
  const [progress, setProgress] = useState(null);
  const inspectionId = searchParams.get("id");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formValues, setFormValues] = useState({
    facility: "",
    type: "",
    assignee: "",
    schedule: "",
    category: "",
  });
  const [previousAssignee, setPreviousAssignee] = useState(null);
  const [entries, setEntries] = useState({
    security: [],
    "equipment-&-appliances": [],
    "buildings-&-surroundings": [],
    "personnel-&-ambience": [],
    "health,-safety,-&-environment": [],
    general: [],
  });
  const [questions, setQuestions] = useState({
    security: [],
    "equipment-&-appliances": [],
    "buildings-&-surroundings": [],
    "personnel-&-ambience": [],
    "health,-safety,-&-environment": [],
    general: [],
  });
  const [selectedAnswerTypes, setSelectedAnswerTypes] = useState({
    security: "",
    "equipment-&-appliances": "",
    "buildings-&-surroundings": "",
    "personnel-&-ambience": "",
    "health,-safety,-&-environment": "",
    general: "",
  });
  const answerTypes = ["Good Bad", "Yes No"];
  const [facilities, setFacilities] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [allAssignees, setAllAssignees] = useState([]);
  const [type, setType] = useState(null);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [selectedAssigneeValue, setSelectedAssigneeValue] = useState(null);
  const [isOtherUserEditing, setIsOtherUserEditing] = useState(false);
  const [isChecklistQuestions, setIsChecklistQuestions] = useState([])
  const [selectedQuestionType, setSelectedQuestionType] = useState("");
  const [selectedChecklistQuestions, setSelectedChecklistQuestions] = useState([]);

  // Add current user to activeUsers array
  const addUserToActiveUsers = async (inspectionId, userId) => {
    const inspectionRef = doc(db, "inspections", inspectionId);
    await updateDoc(inspectionRef, {
      activeUsers: arrayUnion(userId),
    });
  };

  // Remove current user from activeUsers array
  const removeUserFromActiveUsers = async (inspectionId, userId) => {
    const inspectionRef = doc(db, "inspections", inspectionId);
    await updateDoc(inspectionRef, {
      activeUsers: arrayRemove(userId),
    });
  };

  useEffect(() => {
    if (inspectionId) {
      const docRef = doc(db, "inspections", inspectionId);
      const fetchInspection = async () => {
        setLoading(true);
        try {
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const createdData = docSnap.data();
            setInspectionDetails(createdData);
            setCreatedDocExists(true); // Set createdDocExists to true

            setPreviousAssignee(createdData.assignee);

            // Pre-fill form values
            setFormValues({
              facility: createdData.facility?.value || "",
              type: createdData.type || "",
              assignee: createdData.assignee?.name || "",
              schedule: createdData.schedule || "",
              category: createdData.category || "",
            });

            // Pre-fill entries
            setEntries(createdData.entries || {});

            // Pre-fill filteredQuestions with saved questions from the database
            if (createdData.filteredQuestions) {
              setFilteredQuestions(createdData.filteredQuestions);
            }

            // Pre-fill selectedAssigneeValue
            setSelectedAssigneeValue(createdData.assignee?.name || "");

            // Pre-fill selectedFacilityType
            setSelectedFacilityType(createdData.type || "");

            // Set type based on facility
            setType(createdData.type || "");

            setFacilityName(createdData.facility?.name || "");
          } else {
            console.error("No inspection found with this ID.");
          }
        } catch (error) {
          console.error("Error fetching inspection:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchInspection();

      // Monitor active users in real-time
      const unsubscribe = onSnapshot(docRef, (doc) => {
        const data = doc.data();
        if (data.activeUsers) {
          const activeUsers = data.activeUsers || [];
          const currentUserId = JSON.parse(
            localStorage.getItem("userData")
          ).userId;
          const otherUsers = activeUsers.filter((id) => id !== currentUserId);

          if (otherUsers.length > 1) {
            setIsOtherUserEditing(true);
          } else {
            setIsOtherUserEditing(false);
          }
        }
      });

      // Cleanup listener
      return () => unsubscribe();
    }
  }, [inspectionId]);

  useEffect(() => {
    if (inspectionId) {
      const storedUserData = JSON.parse(localStorage.getItem("userData"));

      const userId = storedUserData.userId; // Replace with the actual user ID
      addUserToActiveUsers(inspectionId, userId);

      // Cleanup function to remove the user when they leave
      return () => {
        removeUserFromActiveUsers(inspectionId, userId);
      };
    }
  }, [inspectionId]);

  useEffect(() => {
    const getFacilities = async () => {
      try {
        const facilitiesData = await fetchFacilities();
        const facilityData = facilitiesData.map((doc) => ({
          value: doc.id,
          name: doc.facilityName,
          type: doc.type,
          location: doc.location,
        }));
        setFacilities(facilityData);
      } catch (error) {
        console.error("Error fetching facilities:", error);
      }
    };

    const getAssignees = async () => {
      try {
        const fetchedData = await fetchAssignees();

        const assigneesData = fetchedData.map((doc) => ({
          id: doc.id,
          name: doc.name || doc.email,
          facilities: doc.facilities || [],
        }));

        setAllAssignees(assigneesData);
        setAssignees(assigneesData);
      } catch (error) {
        console.error("Error fetching assignees:", error);
      }
    };

    getFacilities();
    getAssignees();
  }, []);

  useEffect(() => {
    // Ensure both type and category are selected
    if (type && formValues.category) {

      // Find the checklist based on the selected type
      const checklist = checklists.find((item) => item.type === type);

      if (checklist && !inspectionId) {
        if (formValues.category === "full-audit") {
          setFilteredQuestions(checklist.inspectionType);
        } else {
          const inspectionType = checklist.inspectionType.find(
            (inspection) => inspection.type === formValues.category
          );
          const questions = inspectionType ? inspectionType.questions : [];
          setFilteredQuestions(questions);
        }
      } else {
        const inspectionType = checklist.inspectionType.find(
          (inspection) => inspection.type === formValues.category
        );
        const questions = inspectionType ? inspectionType.questions : [];
        setIsChecklistQuestions(questions)
        setFilteredQuestions([]); // Reset if no checklist is found
      }
    } else {
      setFilteredQuestions([]); // Reset if conditions aren't met
    }
  }, [type, formValues.category, inspectionId, checklists]);

  // setCategory

  useEffect(() => {
    const selectedFacilityType = facilities.find(
      (facility) => facility.value === formValues.facility
    );

    setSelectedFacilityType(selectedFacilityType);

    // Check if selectedFacilityType is defined
    if (selectedFacilityType) {
      const facilityType = selectedFacilityType.type; // This will only run if selectedFacilityType is defined
      setType(facilityType);
    } else {
      // Handle the case where the facility is not found
      setType(null); // or some default value
    }
  }, [facilities, formValues.facility]);

  useEffect(() => {
    if (inspectionId) {
      setEntries((prevEntries) => {
        const selectedCategory = formValues.category;

        return Object.keys(prevEntries).reduce((newEntries, category) => {
          newEntries[category] = category === selectedCategory ? prevEntries[category] : [];
          return newEntries;
        }, {});
      });

      setFilteredQuestions([]);
    }
  }, [formValues.category, inspectionId]);
  // Add inspectionId to dependencies

  // Filter assignees based on selected facility
  useEffect(() => {
    const selectedFacility = formValues.facility;

    if (selectedFacility) {
      const filteredAssignees = allAssignees.filter((assignee) =>
        assignee.facilities.some(
          (facility) => facility.value === selectedFacility
        )
      );
      setAssignees(filteredAssignees);
    } else {
      setAssignees(allAssignees);
    }
  }, [formValues.facility, allAssignees]);

  const handleAddEntry = (type) => {
    if (questions[type] && selectedAnswerTypes[type]) {
      const newEntry = {
        id: Date.now(),
        question: questions[type],
        answerType: selectedAnswerTypes[type],
        type,
      };

      // Update entries
      setEntries((prevEntries) => ({
        ...prevEntries,
        [type]: [...prevEntries[type], newEntry],
      }));

      // Update filteredQuestions if necessary
      if (formValues.category === "full-audit") {
        setFilteredQuestions((prevQuestions) => {
          const updatedQuestions = prevQuestions.map((questionSet) => {
            if (questionSet.type === type) {
              return {
                ...questionSet,
                questions: [...questionSet.questions, questions[type]],
              };
            }
            return questionSet;
          });
          return updatedQuestions;
        });
      }

      // Reset questions and answer types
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

  const handleDeleteEntry = (idOrIndex, category, type, isFiltered) => {
    if (isFiltered) {
      // Delete from filteredQuestions
      setFilteredQuestions((prevQuestions) => {
        if (formValues.category === "full-audit") {
          return prevQuestions.map((questionSet) => {
            if (questionSet.type === type) {
              return {
                ...questionSet,
                questions: questionSet.questions.filter(
                  (_, index) => index !== idOrIndex
                ),
              };
            }
            return questionSet;
          });
        } else {
          return prevQuestions.filter((_, index) => index !== idOrIndex);
        }
      });
    } else {
      // Delete from entries
      setEntries((prevEntries) => ({
        ...prevEntries,
        [type]: prevEntries[type].filter((entry) => entry.id !== idOrIndex),
      }));
    }
  };

  const handleDeleteChecklist = (index) => {
    setFilteredQuestions((prevQuestions) =>
      prevQuestions.filter((_, i) => i !== index)
    );
  };

  const handleSelectChange = (name, value) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      [name]: value,
    }));
  };

  const handleDateChange = (date) => {
    setFormValues((prevValues) => ({
      ...prevValues,
      schedule: date,
    }));
  };

  const isFormValid = () => {
    const { facility, assignee, schedule, category } = formValues;

    // Ensure all required form fields are filled
    const areFieldsFilled = facility && assignee && schedule && category;

    // Check if there are entries
    const hasEntries = Object.values(entries || {}).some(
      (entryArray) => entryArray && entryArray.length > 0
    );

    // Check if there are checklist questions
    const hasChecklistQuestions = (filteredQuestions || []).length > 0;

    // Form is valid if all fields are filled AND there are entries OR there are checklist questions
    return areFieldsFilled && (hasEntries || hasChecklistQuestions);
  };

  const determineStatus = (scheduleDate, createdAtDate) => {
    const currentDate = new Date();
    const schedule = new Date(scheduleDate);
    const createdAt = new Date(createdAtDate);

    // Check the conditions for status
    if (schedule.toDateString() === createdAt.toDateString()) {
      return "ongoing";
    }
    if (
      schedule - currentDate <= 3 * 24 * 60 * 60 * 1000 &&
      schedule > currentDate
    ) {
      return "upcoming";
    }
    if (schedule.toDateString() === currentDate.toDateString()) {
      return "ongoing";
    }
    return "queued";
  };

  const getNextInspectionSerialNumber = async () => {
    try {
      const inspectionQuery = query(
        collection(db, "inspections"),
        orderBy("serialNumber", "desc"),
        limit(1)
      );
      const snapshot = await getDocs(inspectionQuery);

      if (!snapshot.empty) {
        const lastSerialNumber = snapshot.docs[0].data().serialNumber;
        const numericPart = parseInt(lastSerialNumber.split("-")[1], 10);
        const nextNumber = numericPart + 1;
        return `INS-${String(nextNumber).padStart(3, "0")}`;
      }

      // Start from INS-001 if there are no documents
      return "INS-001";
    } catch (error) {
      console.error("Error fetching serial number:", error);
      throw new Error("Failed to generate serial number.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const selectedFacility = facilities.find(
        (facility) => facility.value === formValues.facility
      );
      const selectedAssignee = allAssignees.find(
        (assignee) => assignee.name === formValues.assignee
      );

      const organizationId = await fetchOrganizationId();
      const createdAt = new Date();
      const status = determineStatus(formValues.schedule, createdAt);
      const serialNumber = await getNextInspectionSerialNumber();

      const updatedEntries = {
        ...entries,
        ...(formValues.category === "full-audit"
          ? Object.keys(entries).reduce((acc, type) => {
            acc[type] = [
              ...(entries[type] || []),
              ...filteredQuestions
                .filter((questionSet) => questionSet.type === type)
                .flatMap((questionSet) => questionSet.questions)
                .map((question) => ({
                  id: doc(collection(db, "inspections")).id,
                  question,
                  answerType: "Yes No",
                  type,
                })),
            ];
            return acc;
          }, {})
          : {
            [formValues.category]: [
              ...(entries[formValues.category] || []),
              ...filteredQuestions.map((question) => ({
                id: doc(collection(db, "inspections")).id,
                question,
                answerType: "Yes No",
                type: formValues.category,
              })),
            ],
          }),
      };

      const inspectionData = {
        facility: {
          name: selectedFacility ? selectedFacility.name : "",
          value: formValues.facility,
        },
        type: type,
        assignee: {
          id: selectedAssignee.id,
          name: selectedAssignee ? selectedAssignee.name : "",
        },
        schedule: formValues.schedule,
        category: formValues.category,
        status,
        createdAt,
        serialNumber,
        entries: updatedEntries,
        organizationId: organizationId,
        activeUsers: [],
      };

      if (createdDocExists) {
        const inspectionRef = doc(db, "inspections", inspectionId);
        // Check if the assignee has changed
        if (previousAssignee && previousAssignee.name !== formValues.assignee) {
          // Notify both the new and former assignees
          await fetch("/api/inspection-update-mail", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              assignee: inspectionData.assignee.name, // New assignee
              dueDate: inspectionData.schedule,
              serialNumber: serialNumber,
              previousAssignee: previousAssignee.name, // Former assignee
              facilityName: inspectionData.facility.name,
              inspectionType: inspectionData.category,
              inspectionID: inspectionData.serialNumber,
            }),
          });
        }
        await updateDoc(inspectionRef, inspectionData);
        toast.success("Inspection updated successfully!");
      } else {
        await fetch("/api/inspection-mail", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            assignee: inspectionData.assignee.name,
            dueDate: inspectionData.schedule,
            serialNumber: serialNumber,
          }),
        });
        await addDoc(collection(db, "inspections"), inspectionData);
        toast.success("Inspection created successfully!");
      }

      setLoading(false);
      router.push("/inspections");
    } catch (error) {
      console.error("Error creating/updating inspection:", error);
      setLoading(false);
    }
  };

  const getVisibleTypes = (type) => {
    switch (type) {
      case "security":
        return ["security"];
      case "equipment-&-appliances":
        return ["equipment-&-appliances"];
      case "buildings-&-surroundings":
        return ["buildings-&-surroundings"];
      case "personnel-&-ambience":
        return ["personnel-&-ambience"];
      case "health,-safety,-&-environment":
        return ["health,-safety,-&-environment"];
      case "general":
        return ["general"];
      case "full-audit":
        return [
          "security",
          "equipment-&-appliances",
          "buildings-&-surroundings",
          "personnel-&-ambience",
          "health,-safety,-&-environment",
          "general",
        ];
      default:
        return [];
    }
  };

  const visibleTypes = getVisibleTypes(formValues.category);

  return (
    <section className="overflow-y-auto">
      <div className="flex flex-col gap-4 md:flex-row justify-between">
        <div className="border-b pb-6 md:pb-0 md:border-b-0 min-w-0 flex gap-4 items-center justify-between">
          <div className="md:hidden">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
              <FiArrowLeft className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-col">
            <p className="text-xl font-semibold leading-6 text-gray-900">
              {createdDocExists ? (
                <span>
                  Update Inspection Checklist for{" "}
                  <strong className="text-[#D22779]">
                    {previousAssignee.name}
                  </strong>
                </span>
              ) : (
                "Create Inspection Checklist"
              )}
            </p>
          </div>
        </div>
      </div>

      {isOtherUserEditing && (
        <div className="bg-yellow-100 p-4 mb-4 rounded-lg">
          <p className="text-yellow-800">
            Warning: Another user is currently editing this inspection.
          </p>
        </div>
      )}

      <form className="mt-8" onSubmit={handleSubmit}>
        <table className="table-auto w-full max-w-sm">
          <tbody>
            {formFields.map((field) => (
              <tr key={field.name} className="border rounded-lg">
                <td className="p-2 text-gray-700 text-sm font-medium w-1/3 bg-[#FCFCFC]">
                  {field.label}
                </td>
                <td className="px-2 w-2/3">
                  {field.name === "schedule" ? (
                    <DatePicker
                      date={formValues.schedule}
                      onChange={handleDateChange}
                    />
                  ) : field.name === "facility" ? (
                    inspectionId ? (<p className="text-sm px-3 py-2 capitalize">{facilityName}</p>) : (
                      <Select
                        value={formValues.facility} // Pre-select the value
                        onValueChange={(value) =>
                          handleSelectChange("facility", value)
                        }
                        disabled={!!inspectionId}
                      >
                        <SelectTrigger className="border-none shadow-none">
                          <SelectValue placeholder="Choose a facility" />
                        </SelectTrigger>
                        <SelectContent>
                          {facilities.map((facility) => (
                            <SelectItem
                              key={facility.value}
                              value={facility.value}
                            >
                              {facility.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>)
                  ) : field.name === "assignee" ? (
                    <Select
                      value={formValues.assignee} // Pre-select the value
                      onValueChange={(value) =>
                        handleSelectChange("assignee", value)
                      }
                    >
                      <SelectTrigger className="border-none shadow-none">
                        <SelectValue placeholder="Choose an assignee" />
                      </SelectTrigger>
                      <SelectContent>
                        {assignees.map((assignee) => (
                          <SelectItem key={assignee.id} value={assignee.name}>
                            {assignee.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.name === "type" ? (
                    <p className="text-sm px-3 py-2 capitalize">
                      {inspectionId ? formValues.type : type || ""}
                    </p>
                  ) : (
                    <Select
                      value={formValues.category} // Pre-select the value
                      onValueChange={(value) => handleSelectChange("category", value)}
                      disabled={!!inspectionId} // Disable if inspectionId is present
                    >
                      <SelectTrigger className="border-none shadow-none">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {formFields
                          .find((field) => field.name === "category")
                          ?.options?.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {formValues.category && (
          <div className="mt-8 border rounded-lg">
            <div className="flex p-4 bg-[#FCFCFC] rounded-lg">
              <p className="w-2/3">Questions</p>
              <p className="w-1/3">Answer Type</p>
            </div>

            <Accordion
              type="multiple"
              defaultValue={[visibleTypes[0]]}
              collapsible={true}
            >
              {visibleTypes.map((type) => (
                <AccordionItem key={type} value={type}>
                  <AccordionTrigger className="p-4 bg-[#F1F2F3] hover:no-underline font-bold">
                    {type.replace(/-/g, " ").toUpperCase()}
                  </AccordionTrigger>
                  <AccordionContent>
                    <Table>
                      <TableBody>
                        {formValues.category === "full-audit"
                          ? filteredQuestions
                            .filter(
                              (questionSet) => questionSet.type === type
                            )
                            .flatMap((questionSet) => questionSet.questions)
                            .map((question, index) => (
                              <TableRow key={index} className="border-b">
                                <TableCell className="w-2/3 pl-4 border-r">
                                  {question}
                                </TableCell>
                                <TableCell className="w-1/3">
                                  <span className="text-[#01B348] bg-[#F0FBF4] py-3 px-8 rounded-lg mr-3">
                                    Yes
                                  </span>
                                  <span className="text-[#D22727] bg-[#FCF2F7] py-3 px-8 rounded-lg">
                                    No
                                  </span>
                                </TableCell>
                                <TableCell className="w-1/4">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                      handleDeleteChecklist(
                                        index,
                                        formValues.category
                                      )
                                    }
                                  >
                                    <RiDeleteBin6Line className="text-red-600" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          : filteredQuestions.map((question, index) => (
                            <TableRow key={index} className="border-b">
                              <TableCell className="w-2/3 pl-4 border-r">
                                {question}
                              </TableCell>
                              <TableCell className="w-1/3">
                                <span className="text-[#01B348] bg-[#F0FBF4] py-3 px-8 rounded-lg mr-3">
                                  Yes
                                </span>
                                <span className="text-[#D22727] bg-[#FCF2F7] py-3 px-8 rounded-lg">
                                  No
                                </span>
                              </TableCell>
                              <TableCell className="w-1/4">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() =>
                                    handleDeleteChecklist(
                                      index,
                                      formValues.category
                                    )
                                  }
                                >
                                  <RiDeleteBin6Line className="text-red-600" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}

                        {entries[type].map((entry) => (
                          <TableRow key={entry.id} className="border-b">
                            <TableCell className="w-2/3 pl-4 border-r">
                              {entry.question}
                            </TableCell>
                            <TableCell className="w-1/3">
                              {entry.answerType
                                .split(" ")
                                .map((answer, index) => (
                                  <span
                                    key={index}
                                    className={`${answer === "Yes" || answer === "Good"
                                      ? "text-[#01B348] bg-[#F0FBF4] py-3 px-8 rounded-lg mr-3"
                                      : answer === "No" || answer === "Bad"
                                        ? "text-[#D22727] bg-[#FCF2F7] py-3 px-8 rounded-lg"
                                        : ""
                                      }`}
                                  >
                                    {answer}
                                  </span>
                                ))}
                            </TableCell>
                            <TableCell className="w-1/4">
                              <Button
                                variant="outline"
                                onClick={() =>
                                  handleDeleteEntry(
                                    entry.id,
                                    formValues.category,
                                    type,
                                    false
                                  )
                                }
                              >
                                <RiDeleteBin6Line className="text-red-600" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    <div className="flex gap-2 mt-4 pt-4 border-t items-center">
                      <Select
                        value={selectedQuestionType}
                        onValueChange={setSelectedQuestionType}
                      >
                        <SelectTrigger className="w-full max-w-md">
                          <SelectValue placeholder="Add more questions" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="custom">Add custom question</SelectItem>
                          {inspectionId && (<SelectItem value="checklist">
                            Add pre selected checklist question
                          </SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedQuestionType === "custom" && (
                      <div className="flex gap-2 mt-4 border-y items-center">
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
                        <Select
                          className="border-left"
                          value={selectedAnswerTypes[type] || ""}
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
                        <Button
                          onClick={() => handleAddEntry(type)}
                          className="bg-[#D22779]"
                          disabled={
                            !questions[type] || !selectedAnswerTypes[type]
                          }
                        >
                          <FaPlus />
                        </Button>
                      </div>
                    )}

                    {selectedQuestionType === "checklist" && inspectionId && (
                      <div className="flex gap-2 mt-4 border-y items-center">
                        <Select
                          className="border-left"
                          value={questions[type]}
                          onValueChange={(value) => {
                            setQuestions((prev) => ({
                              ...prev,
                              [type]: value,
                            }));
                            setSelectedChecklistQuestions((prev) => [...prev, value]); // Add to selected list
                          }}
                        >
                          <SelectTrigger className="border-none shadow-none">
                            <SelectValue placeholder="Choose a checklist question" />
                          </SelectTrigger>
                          <SelectContent>
                            {isChecklistQuestions.map((question, index) => (
                              <SelectItem
                                key={index}
                                value={question}
                                disabled={selectedChecklistQuestions.includes(question)} // Disable if already selected
                              >
                                {question}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select
                          className="border-left"
                          value={selectedAnswerTypes[type] || ""}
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
                        <Button
                          onClick={() => handleAddEntry(type)}
                          className="bg-[#D22779]"
                          disabled={
                            !questions[type] || !selectedAnswerTypes[type]
                          }
                        >
                          <FaPlus />
                        </Button>
                      </div>
                    )}

                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )}

        {formValues.category && (
          <div className="flex justify-end my-8">
            <Button
              className="bg-[#D22779]"
              size="xl"
              disabled={!isFormValid() || loading}
            >
              {loading ? (
                <span className="relative flex h-4 w-4 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                </span>
              ) : (
                <span>
                  {createdDocExists ? "Update Inspection" : "Create Inspection"}
                </span>
              )}
            </Button>
          </div>
        )}
      </form>
    </section>
  );
};

export default Page;
