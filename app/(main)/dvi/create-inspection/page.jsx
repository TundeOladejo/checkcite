"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiArrowLeft } from "react-icons/fi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FaPlus } from "react-icons/fa6";
import { RiDeleteBin6Line } from "react-icons/ri";
import DatePicker from "@/components/DatePicker";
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
  where,
} from "firebase/firestore";

import { fetchAssignees } from "@/lib/fetchAssignees";
import { toast } from "sonner";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchLocations } from "@/lib/fetchLocations";
import { fetchDviTypes } from "@/lib/fetchDviTypes";
import { fetchDviCategories } from "@/lib/fetchDviCategories";
import { fetchDviInspections } from "@/lib/fetchDviInspections";

import checklists from "@/components/QuestionsBank";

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
  const [selectedLocationType, setSelectedLocationType] = useState(null);
  const [locationName, setLocationName] = useState(null);
  const [progress, setProgress] = useState(null);
  const inspectionId = searchParams.get("id");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formValues, setFormValues] = useState({
    location: "",
    type: "",
    assignee: "",
    schedule: "",
    category: "",
  });
  const [categories, setCategories] = useState([]);
  const formFields = [
    {
      label: "Location",
      name: "location",
      placeholder: "Choose a location",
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
      options: categories,
      placeholder: "Select an option",
    },
  ];
  const [previousAssignee, setPreviousAssignee] = useState(null);
  const [entries, setEntries] = useState({});
  const [questions, setQuestions] = useState({});
  const [selectedAnswerTypes, setSelectedAnswerTypes] = useState({});
  const answerTypes = ["Good Bad", "Yes No"];
  const [locations, setLocations] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [allAssignees, setAllAssignees] = useState([]);
  const [type, setType] = useState(null);
  const [dviTypes, setDviTypes] = useState(null);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedAssigneeValue, setSelectedAssigneeValue] = useState(null);
  const [isOtherUserEditing, setIsOtherUserEditing] = useState(false);
  const [isChecklistQuestions, setIsChecklistQuestions] = useState([]);
  const [selectedQuestionType, setSelectedQuestionType] = useState("");
  const [selectedChecklistQuestions, setSelectedChecklistQuestions] = useState(
    []
  );
  const [handlers, setHandlers] = useState([]);
  const [selectedHandler, setSelectedHandler] = useState("");
  const [assignedQuestions, setAssignedQuestions] = useState({});
  const [savedEntries, setSavedEntries] = useState([]);
  const [formCategories, setFormCategories] = useState([]);
  const [savedQuestions, setSavedQuestions] = useState({});

  useEffect(() => {
    if (inspectionId) {
      const docRef = doc(db, "dviInspections", inspectionId);
      const fetchInspection = async () => {
        setLoading(true);
        try {
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const createdData = docSnap.data();
            setInspectionDetails(createdData);
            setCreatedDocExists(true);

            console.log("createdData", createdData);

            setPreviousAssignee(createdData.assignee);

            // Pre-fill form values
            setFormValues({
              location: createdData.location?.name || "",
              type: createdData.type?.name || "",
              assignee: createdData.assignee?.name || "",
              schedule: createdData.schedule || "",
              category: createdData.category || "",
            });
            setEntries(createdData.entries || {});
            setSavedEntries(createdData.handlers || []);
            setSelectedAssigneeValue(createdData.assignee?.name || "");
            setType(createdData.type?.name || "");
            setLocationName(createdData.location?.name || "");

            // Populate filteredQuestions with entries data
            if (createdData.entries) {
              if (createdData.category === "full-audit") {
                // For full audit, structure the questions by type
                const questionsByType = {};
                Object.entries(createdData.entries).forEach(([type, entries]) => {
                  questionsByType[type] = {
                    type,
                    questions: entries.map(entry => entry.question)
                  };
                });
                setFilteredQuestions(Object.values(questionsByType));
              } else {
                // For single category, just extract the questions
                const categoryQuestions = createdData.entries[createdData.category] || [];
                setFilteredQuestions(categoryQuestions.map(entry => entry.question));
              }
            }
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
    }
  }, [inspectionId]);

  useEffect(() => {
    const getLocations = async () => {
      try {
        const locationsData = await fetchLocations();
        const locations = locationsData.map((doc) => ({
          value: doc.id,
          name: doc.address,
        }));
        setLocations(locations);
      } catch (error) {
        console.error("Error fetching locations:", error);
      }
    };

    const getTypes = async () => {
      const types = await fetchDviTypes();
      const typesData = types.map((doc) => ({
        value: doc.id,
        name: doc.typeName,
      }));
      setDviTypes(typesData);
    };

    const getAssignees = async () => {
      try {
        const fetchedData = await fetchAssignees();

        const assigneesData = fetchedData.map((doc) => ({
          id: doc.id,
          name: doc.name || doc.email,
          locations: doc.locations || [],
        }));

        setAllAssignees(assigneesData);
        setAssignees(assigneesData);
        setHandlers(assigneesData);
      } catch (error) {
        console.error("Error fetching assignees:", error);
      }
    };

    const getCategories = async () => {
      try {
        const fetchedData = await fetchDviCategories();
        setFormCategories(fetchedData);

        const categoriesData = fetchedData.map((doc) => ({
          value: doc.value,
          label: doc.category,
        }));

        // Fetch questions for each category from Firestore
        const questionsByCategory = {};
        for (const category of categoriesData) {
          questionsByCategory[category.value] = await fetchQuestionsByType(
            category.value
          );
        }

        const initialAnswerTypes = categoriesData.reduce((acc, category) => {
          acc[category.value] = "";
          return acc;
        }, {});

        const initialAnswerTypesArray = categoriesData.reduce(
          (acc, category) => {
            acc[category.value] = [];
            return acc;
          },
          {}
        );

        setCategories(categoriesData);
        setSelectedAnswerTypes(initialAnswerTypes);
        setEntries(initialAnswerTypesArray);
        setQuestions(initialAnswerTypesArray);
        setAssignedQuestions(initialAnswerTypesArray);
        setSavedQuestions(questionsByCategory); // Add this state
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    getLocations();
    getTypes();
    getAssignees();
    getCategories();
  }, []);

  useEffect(() => {
    // Ensure both type and category are selected
    if (type && formValues.category) {
      // Find the checklist based on the selected type
      const checklist = checklists.find((item) => item.type === type);

      if (checklist && !inspectionId) {
        // Only set filteredQuestions for new inspections
        if (formValues.category === "full-audit") {
          setFilteredQuestions(checklist.inspectionType);
        } else {
          const inspectionType = checklist.inspectionType.find(
            (inspection) => inspection.type === formValues.category
          );
          const questions = inspectionType ? inspectionType.questions : [];
          setFilteredQuestions(questions);
        }
      } else if (!checklist || (checklist == null && !inspectionId)) {
        setSelectedQuestionType("custom");
      } else {
        // For existing inspections, preserve the existing questions
        const inspectionType = checklist.inspectionType.find(
          (inspection) => inspection.type === formValues.category
        );
        const questions = inspectionType ? inspectionType.questions : [];
        setIsChecklistQuestions(questions);

        // Only update filteredQuestions if it's empty (new inspection)
        if (filteredQuestions.length === 0) {
          setFilteredQuestions(questions);
        }
      }
    } else {
      // setFilteredQuestions([]);
    }
  }, [type, formValues.category, inspectionId, checklists]);

  useEffect(() => {
    if (inspectionId) {
      setEntries((prevEntries) => {
        const selectedCategory = formValues.category;

        return Object.keys(prevEntries).reduce((newEntries, category) => {
          newEntries[category] =
            category === selectedCategory ? prevEntries[category] : [];
          return newEntries[category];
        }, {});
      });
    }
  }, [formValues.category, inspectionId]);

  const handleAssignHandler = (question, type, handlerName) => {
    if (!handlerName) return; // Do nothing if no handler is selected

    // Find the previous handler (if any) that has this question
    const previousHandlerIndex = savedEntries.findIndex((entry) =>
      entry.questions.includes(question)
    );

    // Remove the question from the previous handler
    let updatedEntries = [...savedEntries];
    if (previousHandlerIndex !== -1) {
      updatedEntries[previousHandlerIndex] = {
        ...updatedEntries[previousHandlerIndex],
        questions: updatedEntries[previousHandlerIndex].questions.filter(
          (q) => q !== question
        ),
      };

      // If the previous handler has no more questions, remove them entirely
      if (updatedEntries[previousHandlerIndex].questions.length === 0) {
        updatedEntries.splice(previousHandlerIndex, 1);
      }
    }

    // Check if the new handler already exists in savedEntries
    const newHandlerIndex = updatedEntries.findIndex(
      (entry) => entry.handler === handlerName
    );

    if (newHandlerIndex !== -1) {
      // Add the question to the existing handler's list
      updatedEntries[newHandlerIndex] = {
        ...updatedEntries[newHandlerIndex],
        questions: [...updatedEntries[newHandlerIndex].questions, question],
      };
    } else {
      // Add a new entry for the handler
      updatedEntries.push({ handler: handlerName, questions: [question] });
    }

    // Update the state
    setSavedEntries(updatedEntries);
  };

  const handleQuestionSelection = (question, type) => {
    // Check if the question is already assigned to any handler
    const isAssigned = savedEntries.some((entry) =>
      entry.questions.includes(question)
    );

    if (isAssigned) {
      // If the question is already assigned, remove it from all handlers
      setSavedEntries((prevEntries) =>
        prevEntries.map((entry) => ({
          ...entry,
          questions: entry.questions.filter((q) => q !== question),
        }))
      );
    } else {
      // If the question is not assigned, add it to the assignedQuestions for the current category
      setAssignedQuestions((prev) => ({
        ...prev,
        [type]: [...(prev[type] || []), question],
      }));
    }
  };

  const checkQuestionExists = async (questionText) => {
    try {
      const q = query(
        collection(db, "dviQuestions"),
        where("text", "==", questionText),
        limit(1)
      );
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error("Error checking question existence:", error);
      return false;
    }
  };

  const saveQuestionToDB = async (questionText, type, answerType) => {
    try {
      await addDoc(collection(db, "dviQuestions"), {
        text: questionText,
        type,
        answerType,
        createdAt: new Date(),
      });
    } catch (error) {
      console.error("Error saving question:", error);
    }
  };

  const fetchQuestionsByType = async (type) => {
    try {
      const q = query(
        collection(db, "dviQuestions"),
        where("type", "==", type)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => doc.data().text);
    } catch (error) {
      console.error("Error fetching questions:", error);
      return [];
    }
  };

  const handleAddEntry = async (type) => {
    if (questions[type] && selectedAnswerTypes[type]) {
      const newQuestion = questions[type];

      // Check if question already exists in database
      const questionExists = await checkQuestionExists(newQuestion);

      if (!questionExists) {
        // Save the new question to Firestore
        await saveQuestionToDB(newQuestion, type, selectedAnswerTypes[type]);
      }

      // Add the question to filteredQuestions
      setFilteredQuestions((prevQuestions) => {
        if (formValues.category === "full-audit") {
          return prevQuestions.map((questionSet) => {
            if (questionSet.type === type) {
              return {
                ...questionSet,
                questions: [...questionSet.questions, newQuestion],
              };
            }
            return questionSet;
          });
        } else {
          return [...prevQuestions, newQuestion];
        }
      });

      // Reset the input fields
      setQuestions((prev) => ({ ...prev, [type]: "" }));
      setSelectedAnswerTypes((prev) => ({ ...prev, [type]: "" }));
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
      setEntries((prevEntries) => {
        const updatedEntries = {
          ...prevEntries,
          [type]: prevEntries[type].filter((entry) => entry.id !== idOrIndex),
        };

        // Remove the deleted question from savedEntries
        const deletedQuestion = prevEntries[type].find(
          (entry) => entry.id === idOrIndex
        )?.question;

        if (deletedQuestion) {
          setSavedEntries((prevSavedEntries) =>
            prevSavedEntries.map((entry) => ({
              ...entry,
              questions: entry.questions.filter(
                (question) => question !== deletedQuestion
              ),
            }))
          );
        }

        return updatedEntries;
      });
    }
  };

  const handleDeleteChecklist = (index, type) => {
    // Get the question to be deleted
    let questionToDelete;

    if (formValues.category === "full-audit") {
      // For full audit, find the question set by type and get the specific question
      const questionSet = filteredQuestions.find(
        (questionSet) => questionSet.type === type
      );
      if (questionSet) {
        questionToDelete = questionSet.questions[index];
      }
    } else {
      // For non-full audit, directly access the question by index
      questionToDelete = filteredQuestions[index];
    }

    if (!questionToDelete) {
      console.error("Question to delete is undefined.");
      return;
    }

    // Remove the question from filteredQuestions
    setFilteredQuestions((prevQuestions) => {
      if (formValues.category === "full-audit") {
        // For full audit, find the question set by type and remove the specific question
        return prevQuestions.map((questionSet) => {
          if (questionSet.type === type) {
            return {
              ...questionSet,
              questions: questionSet.questions.filter(
                (_, qIndex) => qIndex !== index
              ),
            };
          }
          return questionSet;
        });
      } else {
        // For non-full audit, simply remove the question by index
        return prevQuestions.filter((_, qIndex) => qIndex !== index);
      }
    });

    // Remove the question from any handler's assigned questions in savedEntries
    setSavedEntries(
      (prevEntries) =>
        prevEntries
          .map((entry) => ({
            ...entry,
            questions: entry.questions.filter(
              (question) => question !== questionToDelete
            ),
          }))
          .filter((entry) => entry.questions.length > 0) // Remove handlers with no questions
    );

    toast.success("Question deleted and removed from handlers.");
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
    const { location, type, assignee, schedule, category } = formValues;

    // Ensure all required form fields are filled
    const areFieldsFilled =
      location && type && assignee && schedule && category;

    // Check if all questions are assigned to handlers
    const allQuestionsAssigned = (() => {
      if (formValues.category === "full-audit") {
        // For full audit, check all categories
        return Object.keys(entries).every((type) => {
          const questionsInCategory = filteredQuestions
            .filter((questionSet) => questionSet.type === type)
            .flatMap((questionSet) => questionSet.questions);
          return questionsInCategory.every((question) =>
            savedEntries.some((entry) => entry.questions.includes(question))
          );
        });
      } else {
        // For a specific category, check only that category
        const questionsInCategory = filteredQuestions;
        return questionsInCategory.every((question) =>
          savedEntries.some((entry) => entry.questions.includes(question))
        );
      }
    })();

    // Form is valid if all fields are filled AND all questions are assigned
    return areFieldsFilled && allQuestionsAssigned;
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
        collection(db, "dviInspections"),
        orderBy("serialNumber", "desc"),
        limit(1)
      );
      const snapshot = await getDocs(inspectionQuery);

      if (!snapshot.empty) {
        const lastSerialNumber = snapshot.docs[0].data().serialNumber;
        const numericPart = parseInt(lastSerialNumber.split("-")[1], 10);
        const nextNumber = numericPart + 1;
        return `DVI-${String(nextNumber).padStart(3, "0")}`;
      }

      // Start from INS-001 if there are no documents
      return "DVI-001";
    } catch (error) {
      console.error("Error fetching serial number:", error);
      throw new Error("Failed to generate serial number.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const selectedLocation = locations.find(
        (location) => location.value === formValues.location
      );
      const selectedType = dviTypes.find(
        (type) => type.name === formValues.type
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
                    id: doc(collection(db, "dviInspections")).id,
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
                  id: doc(collection(db, "dviInspections")).id,
                  question,
                  answerType: "Yes No",
                  type: formValues.category,
                })),
              ],
            }),
      };

      const inspectionData = {
        location: {
          name: selectedLocation ? selectedLocation.name : "",
          value: formValues.location,
        },
        type: {
          name: selectedType ? selectedType.name : "",
          value: formValues.type,
        },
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
        handlers: savedEntries, // Include handlers and their assigned questions
        organizationId: organizationId,
        activeUsers: [],
      };

      if (createdDocExists) {
        const inspectionRef = doc(db, "dviInspections", inspectionId);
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
              locationName: inspectionData.location.name,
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
        await addDoc(collection(db, "dviInspections"), inspectionData);
        toast.success("Inspection created successfully!");
      }

      setLoading(false);
      router.push("/dvi");
    } catch (error) {
      console.error("Error creating/updating inspection:", error);
      setLoading(false);
    }
  };

  const getVisibleTypes = (type) => {
    const categoriesData = formCategories.map((doc) => ({
      value: doc.value,
      label: doc.category,
    }));

    const categoryValues = categoriesData.map((category) => category.value);

    switch (type) {
      case "full-audit":
        return categoryValues;
      default:
        if (categoryValues.includes(type)) {
          return [type];
        }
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
                  ) : field.name === "location" ? (
                    inspectionId ? (
                      <p className="text-sm px-3 py-2 capitalize">
                        {locationName}
                      </p>
                    ) : (
                      <Select
                        value={formValues.location}
                        onValueChange={(value) =>
                          handleSelectChange("location", value)
                        }
                        disabled={!!inspectionId || locations?.length < 1}
                      >
                        <SelectTrigger className="border-none shadow-none">
                          {locations?.length < 1 ? (
                            <SelectValue placeholder="No location available" />
                          ) : (
                            <SelectValue placeholder="Choose a location" />
                          )}
                        </SelectTrigger>
                        <SelectContent>
                          {locations?.map((location) => (
                            <SelectItem
                              key={location.value}
                              value={location.value}
                            >
                              {location.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )
                  ) : field.name === "assignee" ? (
                    <Select
                      value={formValues.assignee}
                      onValueChange={(value) =>
                        handleSelectChange("assignee", value)
                      }
                      disabled={assignees?.length < 1}
                    >
                      <SelectTrigger className="border-none shadow-none">
                        {assignees?.length < 1 ? (
                          <SelectValue placeholder="No assignee available" />
                        ) : (
                          <SelectValue placeholder="Choose an assignee" />
                        )}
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
                    inspectionId ? (
                      <p className="text-sm px-3 py-2 capitalize">
                        {formValues.type}
                      </p>
                    ) : (
                      <Select
                        value={formValues.type}
                        onValueChange={(value) =>
                          handleSelectChange("type", value)
                        }
                        disabled={dviTypes?.length < 1}
                      >
                        <SelectTrigger className="border-none shadow-none">
                          {dviTypes?.length < 1 ? (
                            <SelectValue placeholder="No type available" />
                          ) : (
                            <SelectValue placeholder="Choose a type" />
                          )}
                        </SelectTrigger>
                        <SelectContent>
                          {dviTypes?.map((option) => (
                            <SelectItem key={option.id} value={option.name}>
                              {option.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )
                  ) : field.name === "category" ? (
                    inspectionId ? (
                      <p className="text-sm px-3 py-2 capitalize">
                        {formValues.category}
                      </p>
                    ) : (
                      <Select
                        value={formValues.category}
                        onValueChange={(value) =>
                          handleSelectChange("category", value)
                        }
                        disabled={!!inspectionId || categories?.length < 1}
                      >
                        <SelectTrigger className="border-none shadow-none capitalize">
                          {categories?.length < 1 ? (
                            <SelectValue placeholder="No category available" />
                          ) : (
                            <SelectValue placeholder="Choose a category" />
                          )}
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              className="capitalize"
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {formValues.category && (
          <div className="mt-8 border rounded-lg w-full">
            <div className="flex p-4 bg-[#FCFCFC] rounded-lg">
              <p className="w-2/3">Questions</p>
              <p className="w-1/3">Answer Type</p>
            </div>

            <div className="accordion text-sm">
              {visibleTypes.map((type) => (
                <div key={type} className="accordion-item border-b">
                  <input
                    type="checkbox"
                    id={`accordion-${type}`}
                    className="accordion-toggle hidden"
                  />
                  <label
                    htmlFor={`accordion-${type}`}
                    className="accordion-title p-4 bg-[#F1F2F3] hover:no-underline font-bold cursor-pointer flex justify-between items-center"
                  >
                    {type.replace(/-/g, " ").toUpperCase()}
                    <svg
                      className="w-4 h-4 transform transition-transform accordion-arrow"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      ></path>
                    </svg>
                  </label>
                  <div className="accordion-content hidden">
                    <table className="w-full">
                      <tbody>
                        {formValues.category === "full-audit"
                          ? filteredQuestions
                              .filter(
                                (questionSet) => questionSet.type === type
                              )
                              .flatMap((questionSet) => questionSet.questions)
                              .map((question, index) => {
                                const assignedHandler = savedEntries.find(
                                  (entry) => entry.questions.includes(question)
                                )?.handler;

                                return (
                                  <tr
                                    key={index}
                                    className="border-b grid grid-cols-2 gap-2 p-2"
                                  >
                                    <td className="grid md:border-r col-span-2 md:col-span-1 items-center">
                                      <label className="">{question}</label>
                                    </td>
                                    <td className="col-span-2 md:col-span-1">
                                      <td className="grid grid-cols-4 items-center gap-2 lg:gap-8">
                                        <td className="col-span-4 lg:col-span-1">
                                          <span className="text-[#01B348] bg-[#F0FBF4] md:py-2 md:px-4 rounded-lg mr-3">
                                            Yes
                                          </span>
                                          <span className="text-[#D22727] bg-[#FCF2F7] md:py-2 md:px-4  rounded-lg">
                                            No
                                          </span>
                                        </td>
                                        <td className="col-span-4 lg:col-span-2">
                                          <select
                                            value={assignedHandler || ""}
                                            onChange={(e) =>
                                              handleAssignHandler(
                                                question,
                                                type,
                                                e.target.value
                                              )
                                            }
                                            className="border py-1 w-full px-2 rounded"
                                          >
                                            <option value="">
                                              Select Handler
                                            </option>
                                            {handlers.map((handler) => (
                                              <option
                                                key={handler.id}
                                                value={handler.name}
                                              >
                                                {handler.name}
                                              </option>
                                            ))}
                                          </select>
                                        </td>
                                        <td className="col-span-4 lg:col-span-1">
                                          <button
                                            type="button"
                                            className="p-2 border rounded"
                                            onClick={() =>
                                              handleDeleteChecklist(index, type)
                                            }
                                          >
                                            <RiDeleteBin6Line className="text-red-600" />
                                          </button>
                                        </td>
                                      </td>
                                    </td>
                                  </tr>
                                );
                              })
                          : filteredQuestions.map((question, index) => {
                              const questionText =
                                typeof question === "object"
                                  ? question.text
                                  : question;
                              const assignedHandler = savedEntries.find(
                                (entry) =>
                                  entry.questions.includes(questionText)
                              )?.handler;

                              return (
                                <tr
                                  key={index}
                                  className="border-b grid grid-cols-2 gap-2 p-2"
                                >
                                  <td className="grid md:border-r col-span-2 md:col-span-1 items-center">
                                    <label className="">{questionText}</label>
                                  </td>
                                  <td className="col-span-2 md:col-span-1">
                                    <td className="grid grid-cols-4 items-center gap-2 lg:gap-8">
                                      <td className="col-span-4 lg:col-span-1">
                                        <span className="text-[#01B348] bg-[#F0FBF4] md:py-2 md:px-4 rounded-lg mr-3">
                                          Yes
                                        </span>
                                        <span className="text-[#D22727] bg-[#FCF2F7] md:py-2 md:px-4  rounded-lg">
                                          No
                                        </span>
                                      </td>
                                      <td className="col-span-4 lg:col-span-2">
                                        <select
                                          value={assignedHandler || ""}
                                          onChange={(e) =>
                                            handleAssignHandler(
                                              question,
                                              type,
                                              e.target.value
                                            )
                                          }
                                          className="border py-1 w-full px-2 rounded"
                                        >
                                          <option value="">
                                            Select Handler
                                          </option>
                                          {handlers.map((handler) => (
                                            <option
                                              key={handler.id}
                                              value={handler.name}
                                            >
                                              {handler.name}
                                            </option>
                                          ))}
                                        </select>
                                      </td>
                                      <td className="col-span-4 lg:col-span-1">
                                        <button
                                          type="button"
                                          className="p-2 border rounded"
                                          onClick={() =>
                                            handleDeleteChecklist(index, type)
                                          }
                                        >
                                          <RiDeleteBin6Line className="text-red-600" />
                                        </button>
                                      </td>
                                    </td>
                                  </td>
                                </tr>
                              );
                            })}
                      </tbody>
                    </table>

                    <div className="flex gap-2 mt-4 p-4 border-y items-center">
                      <select
                        value={selectedQuestionType}
                        onChange={(e) =>
                          setSelectedQuestionType(e.target.value)
                        }
                        className="w-full max-w-md p-2 border rounded"
                      >
                        <option value="" disabled>
                          Add more questions
                        </option>
                        <option value="custom">Add custom question</option>
                        <option value="checklist">
                          Add pre selected checklist question
                        </option>
                      </select>
                    </div>

                    {selectedQuestionType === "custom" && (
                      <div className="flex gap-2 p-2 mt-4 border-y items-center">
                        <input
                          type="text"
                          placeholder="Enter question"
                          className="border-b shadow-none flex-1 p-2"
                          value={questions[type]}
                          onChange={(e) =>
                            setQuestions((prev) => ({
                              ...prev,
                              [type]: e.target.value,
                            }))
                          }
                        />
                        <select
                          className="border-left p-2 border rounded"
                          value={selectedAnswerTypes[type] || ""}
                          onChange={(e) =>
                            setSelectedAnswerTypes((prev) => ({
                              ...prev,
                              [type]: e.target.value,
                            }))
                          }
                        >
                          <option value="" disabled>
                            Choose answer type
                          </option>
                          {answerTypes.map((answerType) => (
                            <option key={answerType} value={answerType}>
                              {answerType}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAddEntry(type)}
                          className="bg-[#D22779] text-white p-2 rounded"
                          disabled={
                            !questions[type] || !selectedAnswerTypes[type]
                          }
                        >
                          <FaPlus />
                        </button>
                      </div>
                    )}

                    {selectedQuestionType === "checklist" && (
                      <div className="grid grid-cols-5 p-2 gap-2 mt-4 border-y items-center">
                        <select
                          className="border-left p-2 border rounded col-span-3"
                          value={questions[type]}
                          onChange={(e) => {
                            setQuestions((prev) => ({
                              ...prev,
                              [type]: e.target.value,
                            }));
                            setSelectedChecklistQuestions((prev) => [
                              ...prev,
                              e.target.value,
                            ]);
                          }}
                        >
                          <option value="">Choose a checklist question</option>
                          {savedQuestions[type]?.map((question, index) => (
                            <option
                              key={index}
                              value={question}
                              disabled={filteredQuestions.includes(question)}
                            >
                              {question}
                            </option>
                          ))}
                        </select>
                        <select
                          className="border-left p-2 border rounded col-span-1"
                          value={selectedAnswerTypes[type] || ""}
                          onChange={(e) =>
                            setSelectedAnswerTypes((prev) => ({
                              ...prev,
                              [type]: e.target.value,
                            }))
                          }
                        >
                          <option value="">Choose answer type</option>
                          {answerTypes.map((answerType) => (
                            <option key={answerType} value={answerType}>
                              {answerType}
                            </option>
                          ))}
                        </select>
                        <div className="col-span-1">
                          <button
                            type="button"
                            onClick={() => handleAddEntry(type)}
                            className="bg-[#D22779] text-white p-2 rounded"
                            disabled={
                              !questions[type] || !selectedAnswerTypes[type]
                            }
                          >
                            <FaPlus />
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="my-8 px-4">
                      {savedEntries.length > 0 && (
                        <div className="mt-8 px-4">
                          <h4 className="text-lg font-semibold">Overview</h4>
                          {savedEntries.map((entry, index) => (
                            <div
                              key={index}
                              className="border rounded-md p-4 mt-2"
                            >
                              <div className="flex justify-between items-center">
                                <p className="font-bold">{entry.handler}</p>
                                <button
                                  className="p-2 border rounded"
                                  onClick={() => {
                                    setSavedEntries((prevEntries) =>
                                      prevEntries.filter((_, i) => i !== index)
                                    );
                                  }}
                                >
                                  <RiDeleteBin6Line className="text-red-600" />
                                </button>
                              </div>
                              <div className="mt-2">
                                <p className="font-semibold">
                                  Assigned Questions:
                                </p>
                                <ul className="list-disc pl-5">
                                  {entry.questions.map((question, qIndex) => (
                                    <li key={qIndex}>{question}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
