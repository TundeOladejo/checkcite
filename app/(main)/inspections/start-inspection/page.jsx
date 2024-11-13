"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { IoCloudUpload } from "react-icons/io5";
import { FaRegTrashAlt } from "react-icons/fa";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import AssignTaskModal from "@/components/modal/AssignTaskModal";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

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
  const [category, setCategory] = useState("");
  const [comment, setComment] = useState("");
  const [incidentComments, setIncidentComments] = useState([]);
  const [completedDocExists, setCompletedDocExists] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [savedNotes, setSavedNotes] = useState([]);
  const [score, setScore] = useState(0);
  const router = useRouter();
  const storage = getStorage();

  useEffect(() => {
    if (!inspectionId) return;

    const fetchInspectionDetails = async () => {
      try {
        const docRef = doc(db, "inspections", inspectionId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setInspectionDetails(docSnap.data());
        } else {
          setError("No such inspection found!");
        }
      } catch (err) {
        setError("Error fetching inspection details");
      } finally {
        setLoading(false);
      }
    };

    const fetchCompletedInspection = async () => {
      try {
        const completedDocRef = doc(db, "completed-inspection", inspectionId);
        const completedDocSnap = await getDoc(completedDocRef);

        if (completedDocSnap.exists()) {
          setCompletedDocExists(true);
          const completedData = completedDocSnap.data();
          setAnswers(completedData.answers || {});
          setNotes(completedData.notes || {});
          setImages(completedData.images || {});
          setFlaggedIssues(completedData.flaggedIssues || []);
          setAssignedEmails(completedData.assignedEmails || {});
          setScore(completedData.score || 0);
          const updatedProgress = {};
          Object.entries(inspectionDetails.entries || {}).forEach(
            ([category, categoryQuestions]) => {
              updatedProgress[category] = {
                answered: categoryQuestions.length, // All questions are considered answered
                total: categoryQuestions.length,
              };
            }
          );
          setProgress(updatedProgress);
        }
      } catch (err) {
        console.error("Error fetching completed inspection data:", err);
      }
    };

    fetchInspectionDetails();
    fetchCompletedInspection();
  }, [inspectionId]);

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

  const handleAnswerChange = (category, questionId, selectedValue) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: selectedValue,
    }));

    if (selectedValue === "No" || selectedValue === "Bad") {
      setFlaggedIssues((prev) => [
        ...prev,
        { questionId, reason: selectedValue },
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

  const handleAssignTask = (questionId, category) => {
    setSelectedQuestionId(questionId);
    setSelectedCategory(category);
    setShowAssignTaskModal(true);
  };

  const handleNoteChange = (questionId, value) => {
    setNotes((prevNotes) => ({
      ...prevNotes,
      [questionId]: value,
    }));
  };

  const handleImageChange = async (questionId, event) => {
    toast.success("Image uploaded successfully.");
    // const file = event.target.files[0];
    // if (file) {
    //   try {
    //     const storageRef = ref(
    //       storage,
    //       `inspection-images/${inspectionId}/${questionId}-${file.name}`
    //     );

    //     // Upload the file to Firebase Storage
    //     await uploadBytes(storageRef, file);

    //     // Get the download URL for the uploaded file
    //     const fileUrl = await getDownloadURL(storageRef);

    //     setImages((prevImages) => ({
    //       ...prevImages,
    //       [questionId]: fileUrl, // Save URL instead of File
    //     }));

    //     // Display a success message to the user
    //     toast.success("Image uploaded successfully.");
    //   } catch (error) {
    //     console.error("Error uploading image:", error);
    //     toast.error("Failed to upload image.");
    //   }
    // } else {
    //   console.error("No file selected for upload.");
    //   toast.error("Please select a file to upload.");
    // }
  };

  const handleSaveAssignees = (emails, questionId) => {
    setAssignedEmails((prev) => ({
      ...prev,
      [questionId]: emails,
    }));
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

  const saveInspectionChecklist = async (updatedChecklistItem) => {
    try {
      const completedDocRef = doc(db, "completed-inspection", inspectionId);
      const completedDocSnapshot = await getDoc(completedDocRef);

      let checklistData;

      // Check if the document exists
      if (completedDocSnapshot.exists()) {
        checklistData = completedDocSnapshot.data();
        console.log("Existing checklistData:", checklistData);
      } else {
        checklistData = {
          inspectionId,
          answers,
          notes,
          images,
          flaggedIssues,
          assignedEmails,
          score,
          category,
          comment,
          images,
          incidentComments,
          completedAt: new Date(), // Initial timestamp
        };
        console.log("New checklistData:", checklistData);
      }

      // Update checklistData if an item is provided
      if (updatedChecklistItem) {
        checklistData.answers = checklistData.answers.map((item) =>
          item.id === updatedChecklistItem.id
            ? { ...item, ...updatedChecklistItem }
            : item
        );
        console.log("Updated checklistData:", checklistData);
      }

      // Save the updated checklistData with the merged data
      await setDoc(completedDocRef, checklistData, { merge: true });
      console.log("Checklist data saved to Firestore:", checklistData);

      setCompletedDocExists(true); // Set flag to true after initial save

      // Determine new status
      const newStatus =
        checklistData.flaggedIssues?.length > 0 ? "flagged" : "completed";

      // Update status in the inspections collection
      await setDoc(
        doc(db, "inspections", inspectionId),
        { status: newStatus },
        { merge: true }
      );

      // Show toast notification based on flagged issues
      if (checklistData.flaggedIssues?.length > 0) {
        toast.success("Inspection completed", {
          description: "Inspection submitted successfully with flagged issues.",
        });
      } else {
        toast.success("Inspection completed", {
          description: "Inspection submitted successfully.",
        });
      }

      router.push("/inspections");
    } catch (error) {
      console.error("Error saving inspection checklist:", error);
      toast.error("Failed to save inspection checklist.");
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
    if (!inspectionDetails) return false; // If there are no details, inspection isn't complete

    const { entries } = inspectionDetails;
    let allAnsweredGoodOrYes = true;
    let anyNoOrBadWithAssignedEmail = false;

    for (const category in entries) {
      const categoryQuestions = entries[category];
      for (const question of categoryQuestions) {
        const answer = answers[question.id];

        // Check if the answer is not "Yes" or "Good"
        if (answer !== "Yes" && answer !== "Good") {
          allAnsweredGoodOrYes = false; // At least one answer is not "Yes" or "Good"
        }

        // Check if the answer is "No" or "Bad" and there are assigned emails
        if (
          (answer === "No" || answer === "Bad") &&
          assignedEmails[question.id]
        ) {
          anyNoOrBadWithAssignedEmail = true; // At least one answer is "No" or "Bad" with assigned emails
        }
      }
    }

    // Enable if all are "Yes" or "Good", or if any are "No" or "Bad" with assigned emails
    return allAnsweredGoodOrYes || anyNoOrBadWithAssignedEmail;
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
  const logIncident = () => {
    if (comment) {
      setIncidentComments((prev) => [...prev, { category, comment }]);
      setComment(""); // Clear comment box
    }
  };

  // Handle incident deletion
  const deleteIncident = (index) => {
    setIncidentComments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (isInspectionComplete()) {
      saveInspectionChecklist(); // Call the save function when the checklist is complete
    } else {
      alert("Please complete all necessary fields before saving.");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <div className="w-full mx-auto flex flex-col justify-center mt-10 border max-w-[740px] rounded-lg">
        <p className="font-bold text-xl capitalize text-center mt-8">
          Facility Inspection Checklist
        </p>
        <div className="flex flex-col justify-center px-10">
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
                        : inspectionDetails[field]}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {/* Questions Accordion */}
          <Accordion
            type="multiple"
            collapsible={true}
            defaultValue={Object.keys(inspectionDetails.entries || {})[0]}
            className="border-none mb-8"
          >
            {Object.entries(inspectionDetails.entries || {})
              .filter(([, categoryQuestions]) => categoryQuestions.length > 0)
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
                                  option
                                )
                              }
                            >
                              {option}
                            </Button>
                          ))}
                          <Button
                            className={`${
                              answers[question.id] === "N/A"
                                ? "bg-[#F2F2F2] border border-[#E4E3E4] text-[#333333]"
                                : "bg-[#FCFCFC] border border-[#E4E3E4]"
                            } px-8 py-2 text-[#333333] hover:text-white shadow-none`}
                            onClick={() =>
                              handleAnswerChange(category, question.id, "N/A")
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
                                        Upload an image (JPG, PNG)
                                      </span>
                                    </div>
                                  </label>
                                  <Input
                                    id={`file-upload-${question.id}`}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleImageChange(question.id, e)
                                    }
                                    className="hidden"
                                  />
                                  {images[question.id] && (
                                    <div className="mt-4">
                                      <img
                                        src={URL.createObjectURL(
                                          images[question.id]
                                        )}
                                        alt="Uploaded preview"
                                        className="max-w-[150px] rounded-md"
                                      />
                                    </div>
                                  )}
                                </div>
                              </TabsContent>
                              <TabsContent value="note">
                                {Object.entries(savedNotes)
                                  .filter(([key]) => key === question.id) // Filter to get the entry that matches question.id
                                  .map(([questionId, notesArray]) => (
                                    <div key={questionId}>
                                      <ul>
                                        {/* Show only the notes specific to the current questionId */}
                                        {notesArray.length > 0 ? (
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
                                          </p> // Display message if no notes exist for the question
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
                              </TabsContent>
                            </Tabs>
                          </>
                        )}

                        {(answers[question.id] === "No" ||
                          answers[question.id] === "Bad") && (
                          <div className="flex">
                            <div className="flex w-full justify-end">
                              <Button
                                className="mt-4 bg-[#D22779] text-white"
                                onClick={() => saveNote(question.id)}
                                disabled={
                                  !notes[question.id] && !images[question.id]
                                }
                              >
                                Save
                              </Button>
                            </div>
                          </div>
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
                  {/* Select Category */}
                  <div>
                    <select
                      className="border p-2 rounded w-full capitalize"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="">Select Incident Category</option>
                      <option value={inspectionDetails["category"]}>
                        {inspectionDetails["category"]}
                      </option>
                    </select>
                  </div>

                  {/* Comment Box with Photo Button */}
                  <div>
                    <Textarea
                      placeholder="Add your comment here"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mb-2"
                    />
                    <Button variant="link" className="mt-2">
                      Add Image
                    </Button>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setComment("")}>
                      Cancel
                    </Button>
                    <Button
                      className="bg-[#D22779] text-white"
                      onClick={logIncident}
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
                          <div>
                            <strong className="capitalize">
                              {incident.category}{" "}
                            </strong>
                            <br />
                            {incident.comment}
                          </div>
                          <div>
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
        {!completedDocExists ? (
          <Button
            onClick={handleSubmit}
            size="xl"
            className="mt-4 bg-[#D22779] text-white"
          >
            Complete Inspection
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            size="xl"
            className="mt-4 bg-[#D22779] text-white"
          >
            Update Inspection
          </Button>
        )}
      </div>

      <AssignTaskModal
        open={showAssignTaskModal}
        setShowAssignTaskModal={setShowAssignTaskModal}
        selectedQuestionId={selectedQuestionId}
        selectedCategory={selectedCategory}
        inspectionId={inspectionId}
        inspectionDetails={inspectionDetails}
        selectedOption={answers[selectedQuestionId]}
        onSaveAssignees={(emails) =>
          handleSaveAssignees(emails, selectedQuestionId)
        }
      />
    </section>
  );
};

export default Page;
