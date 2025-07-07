"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getStorage } from "firebase/storage";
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
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState({});
  const [images, setImages] = useState({});
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [progress, setProgress] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [assignedEmails, setAssignedEmails] = useState({});
  const [category, setCategory] = useState("");
  const [comment, setComment] = useState("");
  const [incidentComments, setIncidentComments] = useState([]);
  const [completedDocExists, setCompletedDocExists] = useState(false);
  const [savedNotes, setSavedNotes] = useState([]);
  const [score, setScore] = useState(0);
  const router = useRouter();
  const storage = getStorage();

  const supabase = createClient();

  useEffect(() => {
    if (!inspectionId) return;

    const fetchData = async () => {
      try {
        // First fetch inspection details
        const { data: inspectionData, error: inspectionError } = await supabase
          .from("Inspection")
          .select("*")
          .eq("id", inspectionId)
          .single();

        if (inspectionError) throw inspectionError;
        if (!inspectionData) throw new Error("No such inspection found!");

        setInspectionDetails(inspectionData);

        // Then try to fetch completed inspection
        const { data: completedData, error: completedError } = await supabase
          .from("CompletedInspection")
          .select("*")
          .eq("id", inspectionId);

        if (completedError) throw completedError;

        if (completedData && completedData.length > 0) {
          const completedInspection = completedData[0];
          setCompletedDocExists(true);
          setAnswers(completedInspection.answers || {});
          setNotes(completedInspection.notes || {});
          setImages(completedInspection.images || {});
          setFlaggedIssues(completedInspection.flaggedIssues || []);
          setAssignedEmails(completedInspection.assignedEmails || {});
          setScore(completedInspection.score || 0);
          setIncidentComments(completedInspection.incidentComments || []);

          const updatedProgress = {};
          Object.entries(inspectionData.entries || {}).forEach(
            ([category, categoryQuestions]) => {
              updatedProgress[category] = {
                answered: categoryQuestions.length,
                total: categoryQuestions.length,
              };
            }
          );
          setProgress(updatedProgress);
        }
      } catch (err) {
        console.error("Error fetching data:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <p className="text-lg text-[#D22779] font-bold">{inspectionDetails.serialNumber}</p>
      <div className="w-full mx-auto flex flex-col justify-center mt-10 border max-w-[740px] rounded-lg">
        <div className="flex flex-col justify-center px-4 md:px-10">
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

          <p className="font-bold text-xl capitalize mt-4">Inspection Result</p>

          <div className="grid grid-cols-3 gap-4 my-4">
            <div className="grid gap-4 border rounded-lg p-4">
              <p className="text-sm text-gray-700">Total Score</p>
              <p className="text-4xl font-bold">{score ? `${score}%` : "N/A"}</p>
            </div>
            <div className="grid gap-4 border rounded-lg p-4">
              <p className="text-sm text-gray-700">Flagged Issues</p>
              <p className="text-4xl font-bold">{flaggedIssues ? flaggedIssues.length : "N/A"}</p>
            </div>
            <div className="grid gap-4 border rounded-lg p-4">
              <p className="text-sm text-gray-700">Reported Incidents</p>
              <p className="text-4xl font-bold">{incidentComments ? incidentComments.length : "N/A"}</p>
            </div>
          </div>

          {flaggedIssues.length > 0 && (
          <Accordion type="single" collapsible className="border-none my-4">
            <AccordionItem value="flagged-issues">
              <AccordionTrigger className="bg-[#F1F2F3] px-4 rounded-lg hover:no-underline font-bold">
                Flagged Issues
              </AccordionTrigger>
              <AccordionContent className="p-4">
              <div className="border rounded-lg mt-4">
              {flaggedIssues.map((issue, index) => (
                <div key={index}>
                  <h2 className="font-bold text-lg capitalize bg-gray-100 px-4 py-2">
                    {issue.category}
                  </h2>
                  <ul className="mt-2 list-disc list-inside p-4">
                    <li>{issue.question}</li>
                    <p className="my-4">
                      <span className="px-4 py-2 rounded-lg border text-[#D22727] bg-[#FCF2F7] border-[#F9E5E5]">
                        {issue.reason}
                      </span>
                    </p>
                    {issue.note && (
                      <li>
                        <strong>Note/Comment:</strong> {issue.note}
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          )}

          {incidentComments.length > 0 && (
            <Accordion type="single" collapsible className="border-none my-4">
            <AccordionItem value="report-incident">
              <AccordionTrigger className="bg-[#F1F2F3] px-4 rounded-lg hover:no-underline font-bold">
                Reported Incidents
              </AccordionTrigger>
              <AccordionContent className="p-4">
                <div className="space-y-4">
                  {/* Logged Incidents */}
                  {/* {incidentComments.length > 0 && ( */}
                    <ul className="mt-4 list-disc list-inside space-y-2">
                      {incidentComments.map((incident, index) => (
                        <li
                          key={index}
                          className="flex flex-col gap-2 p-4 rounded-lg bg-[#F9F9FA]"
                        >
                          <div>{incident.comment}</div>
                        </li>
                      ))}
                    </ul>
                  {/* )} */}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}

          <p className="font-bold text-xl capitalize mt-4 mb-2">
            Inspection Checklist
          </p>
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
                          >
                            N/A
                          </Button>
                        </div>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default Page;
