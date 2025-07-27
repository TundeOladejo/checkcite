"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  updateDoc,
  writeBatch,
  limit,
  query,
  orderBy,
} from "firebase/firestore";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import ConfirmationDialog from "@/components/modal/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import { IoCloudUpload } from "react-icons/io5";
import { FaRegTrashAlt } from "react-icons/fa";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import AssignTaskModal from "@/components/modal/AssignTaskModal";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { fetchEscalations } from "@/lib/fetchEscalations";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import { fetchUsers } from "@/lib/fetchUsers";
import { FiArrowLeft } from "react-icons/fi";
import { createClient } from "@/lib/supabase/client";

const Page = () => {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      {" "}
      {/* Suspense boundary added here */}
      <InspectionContent />
    </Suspense>
  );
};

const InspectionContent = () => {
  const searchParams = useSearchParams();
  const inspectionId = searchParams.get("id");

  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState({});
  const [images, setImages] = useState({});
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [showAssignTaskModal, setShowAssignTaskModal] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [progress, setProgress] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [assignedEmails, setAssignedEmails] = useState({});
  const [serialNumber, setSerialNumber] = useState("");
  const [category, setCategory] = useState("");
  const [comment, setComment] = useState("");
  const [incidentComments, setIncidentComments] = useState([]);
  const [incidentImages, setIncidentImages] = useState([]);
  const [completedDocExists, setCompletedDocExists] = useState(false);
  const [savedNotes, setSavedNotes] = useState([]);
  const [score, setScore] = useState(0);
  const router = useRouter();
  const storage = getStorage();
  const [isConfirmationOpen, setConfirmationOpen] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [escalationsData, setEscalationsData] = useState(false);
  const [allHandlers, setAllHandlers] = useState([]);
  const [selectedHandler, setSelectedHandler] = useState("");
  const [handlers, setHandlers] = useState([]);
  const [incidentHandlers, setIncidentHandlers] = useState([]);
  const [disabledHandlers, setDisabledHandlers] = useState([""]);
  const [theDueDate, setTheDueDate] = useState("");

  const supabase = createClient();

  const filteredHandlers = incidentHandlers;

  useEffect(() => {
    const fetchData = async () => {
      const fetchedUsers = await fetchUsers();
      const usersData = fetchedUsers.map((doc) => ({
        value: doc.email,
        label: doc.email,
      }));
      setIncidentHandlers(usersData);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!inspectionId) return;

    const fetchInspectionDetails = async () => {
      try {
        const { data, error } = await supabase
          .from("Inspection")
          .select("*")
          .eq("id", inspectionId)
          .single();

        if (error) {
          setError("Error fetching inspection details");
          console.error("Supabase error:", error);
          return;
        }

        if (data) {
          setInspectionDetails(data);
          setHandlers(data.handlers);
          console.log("inspection", data);
          console.log("handler", data.handlers);
        } else {
          setError("No such inspection found!");
        }
      } catch (err) {
        setError("Error fetching inspection details");
      } finally {
        setLoading(false);
      }
    };

    fetchInspectionDetails();
  }, [inspectionId]);

  useEffect(() => {
    const fetchEscalationsData = async () => {
      try {
        const data = await fetchEscalations();
        setEscalationsData(data);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      }
    };

    fetchEscalationsData();
  }, []);

  useEffect(() => {
    if (inspectionDetails) {
      const initialProgress = {};
      Object.entries(inspectionDetails.entries || {}).forEach(
        ([category, categoryQuestions]) => {
          initialProgress[category] = {
            answered: 0,
            total: categoryQuestions.length,
          };
        }
      );
      setProgress(initialProgress);
    }
  }, [inspectionDetails]);

  const handleAnswerChange = (
    category,
    questionId,
    selectedValue,
    questionText,
    facilityType
  ) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: selectedValue,
    }));

    if (selectedValue === "No" || selectedValue === "Bad") {
      setFlaggedIssues((prev) => [
        ...prev,
        {
          category: category,
          questionId,
          reason: selectedValue,
          question: questionText,
          type: facilityType,
        },
      ]);
    } else {
      setFlaggedIssues((prev) =>
        prev.filter((issue) => issue.questionId !== questionId)
      );
    }

    setProgress((prevProgress) => {
      const categoryProgress = prevProgress[category];
      const isPreviouslyAnswered = answers[questionId] ? true : false;
      const isNowAnswered = selectedValue ? true : false;

      const answeredCount =
        isNowAnswered && !isPreviouslyAnswered
          ? categoryProgress.answered + 1
          : !isNowAnswered && isPreviouslyAnswered
          ? categoryProgress.answered - 1
          : categoryProgress.answered;

      return {
        ...prevProgress,
        [category]: {
          ...categoryProgress,
          answered: answeredCount,
        },
      };
    });
  };

  const handleUserChange = (index, value) => {
    setSelectedHandler(value);
  };

  const getNextIssueSerialNumber = async () => {
    try {
      const { data, error } = await supabase
        .from("Issue")
        .select("serialNumber")
        .order("serialNumber", { ascending: false })
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        const lastSerialNumber = data[0].serialNumber;
        const numericPart = parseInt(lastSerialNumber.split("-")[1], 10);
        return numericPart + 1;
      }

      return 1;
    } catch (error) {
      console.error("Error fetching issue serial number:", error);
      throw new Error("Failed to generate issue serial number.");
    }
  };

  const getNextReportSerialNumber = async () => {
    try {
      const { data, error } = await supabase
        .from("ReportedIncident")
        .select("serialNumber")
        .order("serialNumber", { ascending: false })
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        const lastSerialNumber = data[0].serialNumber;
        const numericPart = parseInt(lastSerialNumber.split("-")[1], 10);
        return numericPart + 1;
      }

      return 1;
    } catch (error) {
      console.error("Error fetching report serial number:", error);
      throw new Error("Failed to generate report serial number.");
    }
  };

  const handleIncidentImageChange = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newImages = Array.from(files).slice(0, 3); // Limit to 3 files
      const previews = newImages.map((file) => ({
        file,
        preview: URL.createObjectURL(file), // Create object URL for preview
      }));
      setIncidentImages((prevImages) => [...prevImages, ...previews]); // Update state
    }
  };

  const handleImageChange = (questionId, event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newImages = Array.from(files).slice(0, 3); // Limit to 3 files
      const previews = newImages.map((file) => URL.createObjectURL(file));
      setImages((prevImages) => ({
        ...prevImages,
        [questionId]: [...(prevImages[questionId] || []), ...previews].slice(
          0,
          3
        ),
      }));
    }
  };

  const removeIncidentImage = (index) => {
    setIncidentImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeImage = (questionId, index) => {
    setImages((prevImages) => {
      const updatedImages = [...prevImages[questionId]];
      updatedImages.splice(index, 1);
      return { ...prevImages, [questionId]: updatedImages };
    });
  };

  const uploadImages = async (questionId) => {
    if (!images[questionId] || images[questionId].length === 0) {
      toast.error("No images to upload.");
      return;
    }

    setBtnLoading(true);

    try {
      const uploadedUrls = [];
      for (const imagePreview of images[questionId]) {
        const file = await fetch(imagePreview).then((r) => r.blob());
        const fileName = `inspection-images/${inspectionId}/${questionId}-${
          file.name || Date.now()
        }`;

        // Supabase storage upload
        const { data, error } = await supabase.storage
          .from("inspection-images")
          .upload(fileName, file);

        if (error) throw error;

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("inspection-images").getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }
      toast.success("Images uploaded successfully.");
    } catch (error) {
      console.error("Error uploading images:", error);
      toast.error("Failed to upload images.");
    } finally {
      setBtnLoading(false);
    }
  };

  // Function to calculate checklist score
  const calculateChecklistScore = () => {
    let totalScore = 0;
    let count = 0;

    Object.entries(answers).forEach(([questionId, answer]) => {
      if (answer === "Yes" || answer === "Good") {
        totalScore += 1; // Assign 1 for "Yes"
        count += 1; // Count the answered questions
      } else if (answer === "No" || answer === "Bad") {
        count += 1; // Count the answered questions
      }
      // Ignore "N/A"
    });

    // Calculate score percentage
    if (count > 0) {
      const scorePercentage = (totalScore / count) * 100; // Calculate percentage
      setScore(Math.ceil(scorePercentage)); // Round up and update score state
    } else {
      setScore(0); // No answers provided, score is 0%
    }
  };

  // Effect to calculate the score whenever answers change
  useEffect(() => {
    calculateChecklistScore();
  }, [answers]);

  const saveInspectionChecklist = async () => {
    if (!inspectionId) {
      toast.error("Inspection ID is missing.");
      return;
    }

    try {
      const organizationId = await fetchOrganizationId();

      const checklistData = {
        inspectionId: inspectionId,
        answers,
        notes,
        savedNotes: savedNotes,
        images,
        flaggedIssues: flaggedIssues || [],
        score,
        category,
        comment,
        incidentComments: incidentComments || [],
        serialNumber: serialNumber,
        type: inspectionDetails.type,
        completedAt: new Date().toISOString(),
        status:
          flaggedIssues.length > 0 || incidentComments.length > 0
            ? "flagged"
            : "completed",
        organizationId: organizationId,
      };

      // Insert or update completed inspection
      const { error: completedError } = await supabase
        .from("CompletedInspection")
        .upsert(checklistData, { onConflict: "inspectionId" });

      if (completedError) throw completedError;

      // Update inspection status
      const { error: inspectionError } = await supabase
        .from("Inspection")
        .update({ status: checklistData.status })
        .eq("id", inspectionId);

      if (inspectionError) throw inspectionError;

      // Handle flagged issues if present
      if (checklistData.status === "flagged") {
        await saveIssues();
      }

      if (
        checklistData.status === "flagged" &&
        checklistData.incidentComments.length > 0
      ) {
        await saveReportIncidents();
      }

      toast.success(
        checklistData.status === "flagged"
          ? "Inspection submitted successfully with flagged issues."
          : "Inspection submitted successfully."
      );
    } catch (error) {
      console.error("Error saving inspection checklist:", error);
      toast.error("Failed to save inspection checklist. Please try again.");
    }
  };

  const saveIssues = async () => {
    try {
      if (!Array.isArray(flaggedIssues) || flaggedIssues.length === 0) {
        console.warn("No flagged issues to process.");
        return;
      }
      const issuesToCreate = [];
      const startingSerialNumber = await getNextIssueSerialNumber();
      const organizationId = await fetchOrganizationId();
      let nextSerialNumber = startingSerialNumber;

      const formattedSerialNumber = `ESC-${String(nextSerialNumber).padStart(
        3,
        "0"
      )}`;
      nextSerialNumber++;

      const { data: escalation } = await supabase
        .from("Escalation")
        .select("*")
        .eq("organizationId", organizationId)
        .eq("id", inspectionDetails.type);

      const filteredEscalationsDate = escalation[0];

      let dueDate = null;

      if (filteredEscalationsDate) {
        const escalation = filteredEscalationsDate;
        const target = escalation.target || {};
        const resolutionDays = parseInt(target.resolutionDays || 0, 10);
        const resolutionHours = parseInt(target.resolutionHours || 0, 10);
        const resolutionMinutes = parseInt(target.resolutionMinutes || 0, 10);

        // Add delay from first escalation level (if exists)
        let delayDays = 0;

        const category = inspectionDetails.category;
        const categoryData = escalation.categoryData.find(
          (item) => item.category === category
        );

        if (categoryData && categoryData.savedEntries.length > 0) {
          const firstSavedEntry = categoryData.savedEntries[0];

          if (
            firstSavedEntry.escalations &&
            firstSavedEntry.escalations.length > 0
          ) {
            const firstEscalation = firstSavedEntry.escalations[0];
            delayDays = parseInt(firstEscalation.delay || "0", 10);
          }
        }

        // Combine base + delay
        const totalDays = resolutionDays + delayDays;

        const baseDueDate = new Date();
        dueDate = new Date(
          baseDueDate.getTime() +
            totalDays * 24 * 60 * 60 * 1000 +
            resolutionHours * 60 * 60 * 1000 +
            resolutionMinutes * 60 * 1000
        );
      } else {
        console.error("No escalations found.");
      }

      const matchingEscalations = handlers
        .map((escalation) => {
          const matchedIssues = flaggedIssues
            .map((issue) => issue.question)
            .filter((question) => escalation.questions.includes(question));

          // const matchedIssues = flaggedIssues.filter((issue) =>
          //   escalation.questions.includes(issue.question)
          // );

          return matchedIssues.length > 0
            ? {
                ...escalation,
                handler: escalation.handler,
                questions: matchedIssues,
              }
            : null;
        })
        .filter(Boolean); // Remove null values

      if (matchingEscalations.length > 0) {
        matchingEscalations.forEach((escalation) => {
          issuesToCreate.push({
            facility: {
              name: inspectionDetails.facility.name,
              value: inspectionDetails.facility.value,
            },
            type: inspectionDetails.type,
            status: "pending",
            serialNumber: formattedSerialNumber,
            dueDate,
            inspectionId,
            flaggedAt: new Date(),
            createdAt: new Date(),
            issueHandler: escalation.handler,
            comment: incidentComments || "",
            flaggedIssues: escalation.questions,
            organizationId: organizationId,
            category: inspectionDetails.category,
            isReassigned: "no",
            inspectionAssignee: inspectionDetails.assignee,
          });
        });
      }

      // Step 3: Save issues to the database
      if (issuesToCreate.length > 0) {
        try {
          const { data, error } = await supabase
            .from("Issue")
            .insert(issuesToCreate);

          if (error) throw error;

          // Notifications code remains the same
          const notificationPromises = issuesToCreate.map((issue) =>
            fetch("/api/task-mail", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                assignee: issue.issueHandler,
                dueDate: issue.dueDate,
              }),
            })
          );

          await Promise.all(notificationPromises);
          toast.success("Issues created and notifications sent successfully.");
        } catch (error) {
          console.error("Error saving issues:", error);
          toast.error("Failed to save issues. Please try again.");
        }
      } else {
        toast.warning("No issues were generated from the flagged data.");
        console.warn("No issues were generated from the flagged data.");
      }
    } catch (error) {
      console.error("Error saving issues:", error);
      toast.error("Failed to save issues. Please try again.");
    }
  };

  const saveReportIncidents = async () => {
    try {
      if (!Array.isArray(incidentComments) || incidentComments.length === 0) {
        console.warn("No reported incidents to process.");
        return;
      }

      const usersIincidentComments = incidentComments;
      const reportsToCreate = [];
      const startingSerialNumber = await getNextReportSerialNumber();
      const organizationId = await fetchOrganizationId();
      let nextSerialNumber = startingSerialNumber;

      // Step 2: Process matching escalations and create issues
      usersIincidentComments.forEach((report) => {
        const formattedSerialNumber = `RPT-${String(nextSerialNumber).padStart(
          3,
          "0"
        )}`;
        nextSerialNumber++;
        reportsToCreate.push({
          facility: {
            name: inspectionDetails.facility.name,
            value: inspectionDetails.facility.value,
          },
          type: inspectionDetails.type,
          status: "pending",
          serialNumber: formattedSerialNumber,
          inspectionId,
          reportedAt: new Date(),
          createdAt: new Date(),
          reportee: report.selectedHandler,
          comment: report.comment,
          images: report.incidentImages,
          organizationId: organizationId,
        });
      });

      console.log("usersIincidentComments", usersIincidentComments);
      console.log("reportsToCreate", reportsToCreate);

      // Step 3: Save issues to the database
      if (reportsToCreate.length > 0) {
        try {
          const batch = writeBatch(db); // Use Firestore batch for optimized writes
          reportsToCreate.forEach((report) => {
            const newReportRef = doc(collection(db, "reportedIncidents"));
            batch.set(newReportRef, report);
          });
          await batch.commit();

          // Step 4: Notify users about their assigned tasks
          const notificationPromises = reportsToCreate.map((report) =>
            fetch("/api/incident-mail", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                reportee: report.reportee,
                serialNumber: report.serialNumber,
              }),
            })
          );

          await Promise.all(notificationPromises);

          toast.success("Issues created and notifications sent successfully.");
        } catch (error) {
          console.error("Error saving issues:", error);
          toast.error("Failed to save issues. Please try again.");
        }
      } else {
        toast.warning("No issues were generated from the flagged data.");
        console.warn("No issues were generated from the flagged data.");
      }
    } catch (error) {
      console.error("Error saving issues:", error);
      toast.error("Failed to save issues. Please try again.");
    }
  };

  const getButtonStyle = (option, selectedValue) => {
    if (selectedValue === option) {
      if (option.toLowerCase() === "yes" || option.toLowerCase() === "good") {
        return "bg-[#F0FBF4] border border-[#01B348] text-[#01B348]";
      } else if (
        option.toLowerCase() === "no" ||
        option.toLowerCase() === "bad"
      ) {
        return "bg-[#FCF2F7] border border-[#D22727] text-[#D22727]";
      } else {
        return "bg-[#F2F2F2] border border-[#E4E3E4] text-[#D22727]";
      }
    }
    return "bg-[#FCFCFC] border border-[#E4E3E4] text-[#333333] shadow-none";
  };

  const calculateCompletionPercentage = (answered, total) => {
    if (total === 0) return 0;
    return Math.round((answered / total) * 100);
  };

  const completedInspectionExists = Boolean(Object.keys(answers).length);

  const isInspectionComplete = () => {
    if (!inspectionDetails) return false;

    const { entries } = inspectionDetails;
    let allAnsweredGoodOrYes = true;
    let anyNoOrBad = false;

    for (const category in entries) {
      const categoryQuestions = entries[category];
      for (const question of categoryQuestions) {
        const answer = answers[question.id];

        // Check if the answer is not "Yes" or "Good"
        if (answer !== "Yes" && answer !== "Good") {
          allAnsweredGoodOrYes = false; // At least one answer is not "Yes" or "Good"
        }

        // Check if the answer is "No" or "Bad"
        if (answer === "No" || answer === "Bad") {
          anyNoOrBad = true;
        }
      }
    }

    // Enable if all are "Yes" or "Good", or if any are "No" or "Bad" with assigned emails
    return allAnsweredGoodOrYes || anyNoOrBad;
  };

  // Load saved notes from localStorage on component mount
  useEffect(() => {
    const notesFromStorage = localStorage.getItem("savedNotes");
    if (notesFromStorage) {
      setSavedNotes(JSON.parse(notesFromStorage));
    }
  }, []);

  // Update localStorage whenever savedNotes changes
  useEffect(() => {
    localStorage.setItem("savedNotes", JSON.stringify(savedNotes));
  }, [savedNotes]);

  const saveNote = (id) => {
    const note = notes[id];
    if (note) {
      setSavedNotes((prevNotes) => ({
        ...prevNotes,
        [id]: [...(prevNotes[id] || []), note], // Append the note for the specific question ID
      }));
      setNotes({ ...notes, [id]: "" }); // Clear the input field for this question
    }
  };

  const deleteNote = (questionId, noteIndex) => {
    setSavedNotes((prevNotes) => ({
      ...prevNotes,
      [questionId]: prevNotes[questionId].filter((_, i) => i !== noteIndex),
    }));
  };

  // Handle incident logging
  const logIncident = async () => {
    const uploadedImages = [];

    // Upload each image to Firebase Storage
    for (const image of incidentImages) {
      const storageRef = ref(storage, `incident-images/${image.file.name}`);
      await uploadBytes(storageRef, image.file);
      const fileUrl = await getDownloadURL(storageRef);
      uploadedImages.push(fileUrl);
    }

    // Save the comment and uploaded image URLs
    setIncidentComments((prev) => [
      ...prev,
      { comment, selectedHandler, incidentImages: uploadedImages },
    ]);
    setComment("");
    setSelectedHandler("");
    setIncidentImages([]); // Reset images
  };

  // Handle incident deletion
  const deleteIncident = (index) => {
    setIncidentComments((prev) => prev.filter((_, i) => i !== index));
  };

  const confirmSubmit = () => {
    setConfirmationOpen(true);
  };

  const closeConfirmation = () => setConfirmationOpen(false);

  const handleSubmit = async () => {
    setBtnLoading(true);
    if (isInspectionComplete()) {
      try {
        saveInspectionChecklist();
      } catch (error) {
        console.error("Error submitting inspection checklist:", error);
        toast.error("Failed to submit inspection. Please try again later");
      } finally {
        setBtnLoading(false);
        inspectionDetails;
        router.push("/inspections");
      }
    } else {
      toast.error("Please complete all necessary fields before saving.");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <p className="flex gap-8 border-b md:hidden pb-4 items-center">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
          className="flex"
        >
          <FiArrowLeft className="h-4 w-4" />
        </Button>

        <span className="font-bold">Start Inspection</span>
      </p>

      <div className="w-full mx-auto flex flex-col justify-center mt-6 md:mt-10 md:border max-w-[740px] rounded-lg">
        <p className="font-bold text-xl capitalize md:text-center md:mt-8">
          Facility Inspection Checklist
        </p>
        <div className="flex flex-col justify-center md:px-10">
          {/* Inspection details */}
          <table className="table-auto w-full my-10">
            <tbody>
              {["facility", "type", "assignee", "schedule", "category"].map(
                (field) => (
                  <tr key={field} className="border rounded-lg">
                    <td className="p-2 text-gray-700 text-sm font-medium w-1/3 bg-[#FCFCFC] capitalize">
                      {field}
                    </td>
                    <td className="px-2 w-2/3 text-sm capitalize">
                      {field === "facility" || field === "assignee"
                        ? inspectionDetails[field].name
                        : field === "category" || field === "type"
                        ? inspectionDetails[field].replace(/-/g, " ")
                        : inspectionDetails[field]}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {/* Questions Accordion */}
          <Accordion
            type="single"
            collapsible={true}
            className="border-none mb-8"
          >
            {Object.entries(inspectionDetails.entries || {})
              .filter(
                ([, categoryQuestions]) =>
                  Array.isArray(categoryQuestions) &&
                  categoryQuestions.length > 0
              )
              .map(([category, categoryQuestions]) => (
                <AccordionItem key={category} value={category}>
                  <AccordionTrigger className="bg-[#F1F2F3] px-4 capitalize rounded-lg hover:no-underline font-bold">
                    {category.replace(/-/g, " ")}
                    {loading || error ? null : !completedInspectionExists ? (
                      <span className="text-sm text-gray-600 ml-2">
                        {progress[category]?.answered || 0}/
                        {progress[category]?.total || 0} (
                        {calculateCompletionPercentage(
                          progress[category]?.answered || 0,
                          progress[category]?.total || 1
                        )}
                        %)
                      </span>
                    ) : null}{" "}
                    {/* Progress only shown if no completed document */}
                  </AccordionTrigger>
                  <AccordionContent className="p-4">
                    {categoryQuestions.map((question) => (
                      <div
                        key={question.id}
                        className="flex flex-col mb-2 gap-4 border-b py-4"
                      >
                        <p>{question.question}</p>
                        <div className="flex space-x-4">
                          {question.answerType.split(" ").map((option) => (
                            <Button
                              key={option}
                              className={`${getButtonStyle(
                                option,
                                answers[question.id]
                              )} px-8 py-2 hover:text-white shadow-none`}
                              onClick={() =>
                                handleAnswerChange(
                                  category,
                                  question.id,
                                  option,
                                  question.question,
                                  inspectionDetails.type
                                )
                              }
                            >
                              {option}
                            </Button>
                          ))}
                          <Button
                            className={`${
                              answers[question.id] === "N/A"
                                ? "bg-[#F1F2F3] border border-[#E4E3E4] text-[#333333]"
                                : "bg-[#FCFCFC] border border-[#E4E3E4]"
                            } px-8 py-2 text-[#333333] hover:text-white shadow-none`}
                            onClick={() =>
                              handleAnswerChange(
                                category,
                                question.id,
                                "N/A",
                                ""
                              )
                            }
                          >
                            N/A
                          </Button>
                        </div>

                        {/* Show Add Image/Note Tabs if answer is "No" or "Bad" */}
                        {(answers[question.id] === "No" ||
                          answers[question.id] === "Bad") && (
                          <>
                            <Tabs defaultValue="image" className="mt-4">
                              <TabsList className="gap-8">
                                <TabsTrigger value="image">
                                  Upload Image
                                </TabsTrigger>
                                <TabsTrigger value="note">Add Note</TabsTrigger>
                              </TabsList>
                              <TabsContent value="image">
                                <div className="flex flex-col items-center w-full">
                                  <label
                                    htmlFor={`file-upload-${question.id}`}
                                    className="cursor-pointer w-full"
                                  >
                                    <div className="border border-dashed border-gray-400 p-4 py-8 flex flex-col items-center">
                                      <IoCloudUpload className="h-6 w-6" />
                                      <span className="py-2">
                                        Upload up to 3 images (JPG, PNG)
                                      </span>
                                    </div>
                                  </label>
                                  <Input
                                    id={`file-upload-${question.id}`}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) =>
                                      handleImageChange(question.id, e)
                                    }
                                    className="hidden"
                                  />
                                  {images[question.id] &&
                                    images[question.id].length > 0 && (
                                      <div className="flex flex-wrap mt-4 gap-4">
                                        {images[question.id].map(
                                          (imagePreview, index) => (
                                            <div
                                              key={index}
                                              className="relative"
                                            >
                                              <img
                                                src={imagePreview}
                                                alt={`Preview ${index + 1}`}
                                                className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                                              />
                                              <button
                                                onClick={() =>
                                                  removeImage(
                                                    question.id,
                                                    index
                                                  )
                                                }
                                                className="absolute top-0 right-0 bg-white text-red-600 rounded-full p-1"
                                              >
                                                <FaRegTrashAlt />
                                              </button>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    )}

                                  <Button
                                    className="mt-4 bg-[#D22779] text-white"
                                    onClick={() => uploadImages(question.id)}
                                    disabled={
                                      !images[question.id] ||
                                      images[question.id].length === 0 ||
                                      btnLoading
                                    }
                                  >
                                    {btnLoading ? (
                                      <span className="relative flex h-4 w-4 mr-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                                      </span>
                                    ) : (
                                      "Upload Images"
                                    )}
                                  </Button>
                                </div>
                              </TabsContent>

                              <TabsContent value="note">
                                {Object.entries(savedNotes)
                                  .filter(([key]) => key === question.id) // Filter to get the entry that matches question.id
                                  .map(([questionId, notesArray]) => (
                                    <div key={questionId}>
                                      <ul>
                                        {/* Show only the notes specific to the current questionId */}
                                        {Array.isArray(notesArray) &&
                                        notesArray.length > 0 ? (
                                          notesArray.map((note, index) => (
                                            <li
                                              key={index}
                                              className="flex items-center gap-1"
                                            >
                                              {/* Delete button for removing a specific note */}
                                              <Button
                                                variant="icon"
                                                className="text-[#D22779]"
                                                onClick={() =>
                                                  deleteNote(questionId, index)
                                                } // Delete note for specific question
                                              >
                                                <FaRegTrashAlt />
                                              </Button>
                                              <span>{note}</span>
                                            </li>
                                          ))
                                        ) : (
                                          <p className="p-2">
                                            No note(s) added
                                          </p>
                                        )}
                                      </ul>
                                    </div>
                                  ))}

                                <Textarea
                                  placeholder="Write comment..."
                                  value={notes[question.id] || ""}
                                  onChange={(e) =>
                                    setNotes({
                                      ...notes,
                                      [question.id]: e.target.value,
                                    })
                                  }
                                />

                                <div className="flex">
                                  <div className="flex w-full justify-end">
                                    <Button
                                      className="mt-4 bg-[#D22779] text-white"
                                      onClick={() => saveNote(question.id)}
                                      disabled={
                                        !notes[question.id] &&
                                        !images[question.id]
                                      }
                                    >
                                      Save
                                    </Button>
                                  </div>
                                </div>
                              </TabsContent>
                            </Tabs>
                          </>
                        )}
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
          </Accordion>

          <Accordion type="single" collapsible className="border-none mb-8">
            <AccordionItem value="report-incident">
              <AccordionTrigger className="bg-[#F1F2F3] px-4 rounded-lg hover:no-underline font-bold">
                Report an incident
              </AccordionTrigger>
              <AccordionContent className="p-4">
                <div className="space-y-4">
                  {/* Comment Box with Photo Button */}
                  <div>
                    <Textarea
                      placeholder="Add your comment here"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mb-2"
                    />
                    <label className="cursor-pointer mt-2 flex items-center gap-2">
                      <IoCloudUpload className="w-5 h-5" />
                      <span>Add Images</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleIncidentImageChange} // Ensure function is correct
                      />
                    </label>

                    {/* Image Previews */}
                    <div className="flex gap-4 mt-4">
                      {incidentImages?.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image.preview} // Ensure image.preview exists
                            alt={`Preview ${index}`}
                            className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                          />
                          <button
                            className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 text-sm"
                            onClick={() => removeIncidentImage(index)} // Ensure this works
                          >
                            <FaRegTrashAlt />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* assign handler */}
                    <div className="col-span-2">
                      <select
                        className="w-full h-12 px-3 py-2 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-0 focus:border-[#D22779]"
                        value={selectedHandler || ""}
                        onChange={(e) => handleUserChange(0, e.target.value)}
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
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setComment("")}>
                      Cancel
                    </Button>
                    <Button
                      className="bg-[#D22779] text-white"
                      onClick={logIncident}
                      disabled={!comment || !selectedHandler}
                    >
                      Log Incident
                    </Button>
                  </div>

                  {/* Logged Incidents */}
                  {incidentComments.length > 0 && (
                    <ul className="mt-4 list-disc list-inside space-y-2">
                      {incidentComments.map((incident, index) => (
                        <li
                          key={index}
                          className="flex flex-col gap-2 p-4 rounded-lg bg-[#F9F9FA]"
                        >
                          <label
                            htmlFor="comment"
                            className="font-bold text-[#D22779]"
                          >
                            Comment
                          </label>
                          <div id="comment">{incident.comment}</div>
                          <label
                            htmlFor="selectedHandler"
                            className="font-bold text-[#D22779]"
                          >
                            Reportee
                          </label>
                          <div id="selectedHandler">
                            {incident.selectedHandler}
                          </div>

                          {/* Display Uploaded Images */}
                          <div className="flex gap-4 mt-2">
                            {incident.incidentImages.map((url, imgIndex) => (
                              <img
                                key={imgIndex}
                                src={url}
                                alt={`Uploaded ${imgIndex}`}
                                className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                              />
                            ))}
                          </div>

                          <div className="mt-2">
                            <Button
                              variant="link"
                              size="md"
                              className="no-underline hover:no-underline text-[#D22779]"
                              onClick={() => deleteIncident(index)}
                            >
                              Delete
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <div className="mx-auto flex justify-end mt-10 max-w-[740px]">
        <Button
          onClick={confirmSubmit}
          size="xl"
          className="mt-4 bg-[#D22779] text-white"
        >
          Submit
        </Button>
      </div>

      <ConfirmationDialog
        isDialogOpen={isConfirmationOpen}
        onConfirm={handleSubmit}
        onCancel={closeConfirmation}
        disabled={btnLoading}
        btnLoading={btnLoading}
      />
    </section>
  );
};

export default Page;
