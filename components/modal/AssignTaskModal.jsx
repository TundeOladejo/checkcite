import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FaRegTrashAlt } from "react-icons/fa";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Table, TableRow, TableBody, TableCell } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/client"; // Assuming you have a supabase client setup
import { toast } from "sonner";
import getStatusClass from "@/lib/getStatusClass";
import { IoCloudUpload } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import { fetchAssignees } from "@/lib/fetchAssignees";
import cloudinary from "@/lib/cloudinary";

const AssignTaskModal = ({
  rowId,
  open,
  inspectionId,
  issueFacility,
  issueDueDate,
  setShowAssignTaskModal,
  issueCollectionName,
  issueImageCollectionName,
  completedInspectionCollectionName,
}) => {
  const router = useRouter();
  const [inspectionDetails, setInspectionDetails] = useState(null);
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [incidentComments, setIncidentComments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState({});
  const [userRole, setUserRole] = useState("");
  const [showReassignUI, setShowReassignUI] = useState(false);
  const [selectedHandler, setSelectedHandler] = useState("");
  const [handlers, setHandlers] = useState([]);

  const supabase = createClient();

  // Fetch data from Supabase
  const fetchInspectionDetails = async () => {
    if (open && rowId) {
      try {
        const { data, error } = await supabase
          .from(issueCollectionName)
          .select("*")
          .eq("id", rowId)
          .single();

        if (error) throw error;

        if (data) {
          // Transform flaggedIssues from strings to objects
          const flaggedIssues = data.flaggedIssues.map((issue) => {
            // Ensure issue is an object
            if (typeof issue === "string") {
              return {
                issue, // Store the string in a `description` property
                incidentImages: [], // Initialize an empty array for images
              };
            }
            return issue; // If it's already an object, return it as is
          });

          setInspectionDetails(data);
          setFlaggedIssues(flaggedIssues); // Use the transformed array
          setIncidentComments(data.incidentComments || []);
        }
      } catch (error) {
        console.error("Error fetching document: ", error);
      }
    }
  };

  useEffect(() => {
    // Fetch handlers from your backend or use a predefined list
    const fetchHandlers = async () => {
      try {
        const fetchedData = await fetchAssignees();
        const assigneesData = fetchedData.map((doc) => ({
          id: doc.id,
          name: doc.name || doc.email,
          facilities: doc.facilities || [],
        }));
        setHandlers(assigneesData);
      } catch (error) {
        console.error("Error fetching handlers: ", error);
      }
    };

    fetchHandlers();
  }, []);

  useEffect(() => {
    fetchInspectionDetails();
  }, [open, rowId]);

  useEffect(() => {
    const newPreviewUrls = {};
    flaggedIssues.forEach((issue, index) => {
      if (issue.incidentImages) {
        newPreviewUrls[index] = issue.incidentImages.map((image) =>
          image instanceof File ? URL.createObjectURL(image) : null
        );
      }
    });
    setPreviewUrls(newPreviewUrls);

    // Clean up object URLs
    return () => {
      Object.values(newPreviewUrls)
        .flat()
        .forEach((url) => URL.revokeObjectURL(url));
    };
  }, [flaggedIssues]);

  const handleImageChange = (event, issueIndex) => {
    const files = Array.from(event.target.files);

    // Check if adding these files would exceed the 3-image limit
    const currentImages =
      flaggedIssues[issueIndex]?.incidentImages?.length || 0;
    const totalAfterUpload = currentImages + files.length;

    if (totalAfterUpload > 3) {
      toast.error("You can upload a maximum of 3 images per issue.");
      return;
    }

    setFlaggedIssues((prevIssues) => {
      const updatedIssues = [...prevIssues];

      // Ensure the current issue is an object and has an incidentImages property
      if (
        typeof updatedIssues[issueIndex] !== "object" ||
        updatedIssues[issueIndex] === null
      ) {
        updatedIssues[issueIndex] = {
          issue: updatedIssues[issueIndex],
          incidentImages: [],
        };
      }

      if (!updatedIssues[issueIndex].incidentImages) {
        updatedIssues[issueIndex].incidentImages = [];
      }

      // Filter out files that are already in the array based on name
      const newImages = files.filter(
        (file) =>
          !updatedIssues[issueIndex].incidentImages.some(
            (existingImage) => existingImage.file.name === file.name
          )
      );

      // Add only the new images, including preview URLs
      const newImageObjects = newImages.map((file) => ({
        file,
        preview: URL.createObjectURL(file), // Generate preview URL
      }));

      updatedIssues[issueIndex].incidentImages = [
        ...updatedIssues[issueIndex].incidentImages,
        ...newImageObjects,
      ];

      return updatedIssues;
    });
  };

  const handleImageDelete = (issueIndex, imageIndex) => {
    setFlaggedIssues((prevIssues) => {
      return prevIssues.map((issue, i) => {
        // Check if this is the correct issue
        if (i === issueIndex) {
          return {
            ...issue, // Spread to maintain immutability
            incidentImages:
              issue.incidentImages?.filter((_, idx) => idx !== imageIndex) ||
              [],
          };
        }
        return issue;
      });
    });
  };

  const handleUploadToCloudinary = async (index) => {
    const issue = flaggedIssues[index];

    // Check if issue and incidentImages exist
    if (!issue?.incidentImages || issue.incidentImages.length === 0) {
      toast.error("Please select at least one image to upload for this issue.");
      return;
    }

    if (issue.incidentImages.length > 3) {
      toast.error("Maximum of 3 images allowed per issue.");
      return;
    }

    try {
      setUploading(true);
      const uploadedImageUrls = [];

      for (const image of issue.incidentImages) {
        // Skip if already uploaded (URL exists)
        if (typeof image === "string") {
          uploadedImageUrls.push(image);
          continue;
        }

        const formData = new FormData();
        formData.append("file", image.file);
        formData.append("upload_preset", "issuesImages");
        formData.append(
          "folder",
          `${issueImageCollectionName}/${rowId}/${index}`
        );

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        uploadedImageUrls.push(data.secure_url);
      }

      // Update database with image URLs
      const { error } = await supabase
        .from(issueCollectionName)
        .update({
          flaggedIssues: flaggedIssues.map((issue, i) =>
            i === index
              ? { ...issue, incidentImages: uploadedImageUrls }
              : issue
          ),
        })
        .eq("id", rowId);

      if (error) throw error;

      toast.success("Images uploaded successfully.");
    } catch (error) {
      console.error("Error uploading images:", error);
      toast.error("Failed to upload images.");
    } finally {
      setUploading(false);
    }
  };

  // const handleUploadToSupabase = async (index) => {
  //   const issue = flaggedIssues[index];

  //   // Check if issue and incidentImages exist
  //   if (!issue?.incidentImages || issue.incidentImages.length === 0) {
  //     toast.error("Please select at least one image to upload for this issue.");
  //     return;
  //   }

  //   // Check if exceeding maximum
  //   if (issue.incidentImages.length > 3) {
  //     toast.error("Maximum of 3 images allowed per issue.");
  //     return;
  //   }

  //   try {
  //     setUploading(true);
  //     const uploadedImageUrls = [];

  //     for (const image of issue.incidentImages) {
  //       const filePath = `${issueImageCollectionName}/${rowId}/${index}/${image.file.name}`;

  //       // Upload the file to Supabase Storage
  //       const { data, error } = await supabase.storage
  //         .from('issues')
  //         .upload(filePath, image.file);

  //       if (error) throw error;

  //       // Get the public URL
  //       const { data: { publicUrl } } = supabase.storage
  //         .from('issues')
  //         .getPublicUrl(filePath);

  //       uploadedImageUrls.push(publicUrl);
  //     }

  //     // Update Supabase with image URLs for the specific issue
  //     const { error } = await supabase
  //       .from(issueCollectionName)
  //       .update({
  //         flaggedIssues: flaggedIssues.map((issue, i) =>
  //           i === index ? { ...issue, incidentImages: uploadedImageUrls } : issue
  //         )
  //       })
  //       .eq('id', rowId);

  //     if (error) throw error;

  //     toast.success("Images uploaded successfully.");
  //   } catch (error) {
  //     console.error("Error uploading images:", error);
  //     toast.error("Failed to upload images.");
  //   } finally {
  //     setUploading(false);
  //   }
  // };

  const handleMarkAsDone = (index) => {
    const updatedIssues = [...flaggedIssues];
    updatedIssues[index].status =
      updatedIssues[index].status === "done" ? "not-done" : "done";
    setFlaggedIssues(updatedIssues);
    saveStatusToSupabase(updatedIssues);
  };

  const handleMarkIncidentAsDone = (index) => {
    const updatedComments = [...incidentComments];
    updatedComments[index].status =
      updatedComments[index].status === "done" ? "not-done" : "done";
    setIncidentComments(updatedComments);
    saveIncidentStatusToSupabase(updatedComments);
  };

  const getHandlerName = (handlerId) => {
    const handler = handlers.find((h) => h.id === handlerId);
    return handler ? handler.name : "Unknown Handler";
  };

  const handleReassignIssue = async () => {
    if (!selectedHandler) {
      toast.error("Please select a handler.");
      return;
    }

    try {
      // Calculate new due date (1 day later)
      const currentDueDate = new Date(inspectionDetails.dueDate);
      const newDueDate = new Date(currentDueDate);
      newDueDate.setDate(newDueDate.getDate() + 1);

      const { error } = await supabase
        .from(issueCollectionName)
        .update({
          issueHandler: selectedHandler,
          isReassigned: "yes",
          dueDate: newDueDate.toISOString(),
        })
        .eq("id", rowId);

      if (error) throw error;

      // Send notification emails
      sendNotificationEmail(inspectionDetails.issueHandler, selectedHandler);

      toast.success("Issue reassigned successfully.");
      setShowReassignUI(false);
      fetchInspectionDetails();
    } catch (error) {
      console.error("Error reassigning issue: ", error);
      toast.error("Failed to reassign issue.");
    }
  };

  const sendNotificationEmail = async (previousHandlerId, newHandlerId) => {
    const previousHandler = handlers.find((h) => h.id === previousHandlerId);
    const newHandler = handlers.find((h) => h.id === newHandlerId);

    if (!previousHandler || !newHandler) {
      console.error("Handler not found.");
      return;
    }

    const previousHandlerEmail = previousHandler.name;
    const newHandlerEmail = newHandler.name;

    await fetch("/api/task-update-mail", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assignee: newHandlerEmail, // New assignee
        dueDate: inspectionDetails.dueDate,
        previousAssignee: previousHandlerEmail, // Former assignee
        facilityName: inspectionDetails.facility.name,
        inspectionType: inspectionDetails.category,
        inspectionID: inspectionDetails.serialNumber,
      }),
    });
  };

  const saveIncidentStatusToSupabase = async (updatedComments) => {
    try {
      const { error } = await supabase
        .from(issueCollectionName)
        .update({ incidentComments: updatedComments })
        .eq("id", rowId);

      if (error) throw error;
    } catch (error) {
      console.error("Error saving incident status: ", error);
      toast.error("Failed to save incident status.");
    }
  };

  const saveStatusToSupabase = async (updatedIssues) => {
    try {
      // Update both the issue and the completed inspection
      await supabase
        .from(completedInspectionCollectionName)
        .update({ flaggedIssues: updatedIssues })
        .eq("id", inspectionId);

      await supabase
        .from(issueCollectionName)
        .update({ flaggedIssues: updatedIssues })
        .eq("id", rowId);
    } catch (error) {
      console.error("Error saving status: ", error);
      toast.error("Failed to save status.");
    }
  };

  const isAllDone = flaggedIssues.every((issue) => issue.status === "done");
  const isAllCommentsDone = incidentComments.every(
    (comment) => comment.status === "done"
  );

  const handleResolveIssue = async () => {
    if (!Array.isArray(flaggedIssues) || flaggedIssues.length === 0) {
      console.error("No flagged issues found.");
      toast.error("No flagged issues found.");
      return;
    }

    if (!rowId) {
      console.error("Inspection ID is undefined.");
      toast.error("Inspection ID is missing.");
      return;
    }

    // If the user is Supervisor or Admin, check if all issues are resolved
    if (
      (userRole === "supervisor" || userRole === "admin") &&
      (!isAllDone || !isAllCommentsDone)
    ) {
      toast.error("Please resolve all issues!");
      return;
    }

    // Check if all flagged issues have at least 1 image
    const allIssuesHaveImages = flaggedIssues.every(
      (issue) => issue.incidentImages && issue.incidentImages.length > 0
    );

    // Determine status based on userRole and whether all issues have images
    const status =
      userRole === "handler"
        ? "pending" // Handlers should mark issues as "pending"
        : (allIssuesHaveImages && userRole === "supervisor") ||
          userRole === "admin"
        ? "resolved" // Supervisors/Admins should mark as "resolved" if all images are present
        : "pending"; // If there are missing images, the status should be "pending"

    try {
      setLoading(true);

      // Sanitize incidentComments to ensure no undefined values
      const sanitizedComments = incidentComments.map((comment) => ({
        ...comment,
        incidentImages: comment.incidentImages || [], // Ensure incidentImages is always an array
      }));

      // Update the issue with the determined status
      const { error: issueError } = await supabase
        .from(issueCollectionName)
        .update({
          issueHandler: inspectionDetails.issueHandler,
          dueDate: inspectionDetails.dueDate,
          facility: inspectionDetails.facility,
          flaggedIssues: inspectionDetails.flaggedIssues,
          incidentComments: sanitizedComments,
          inspectionId: inspectionDetails.inspectionId,
          status, // Use the dynamically determined status
          type: inspectionDetails.type,
          serialNumber: inspectionDetails.serialNumber,
          organizationId: inspectionDetails.organizationId,
          resolvedAt: new Date().toISOString(),
          category: inspectionDetails.category,
          isReassigned: inspectionDetails.isReassigned,
        })
        .eq("id", rowId);

      if (issueError) throw issueError;

      // Update the completed inspection to "resolved" or "pending"
      const { error: inspectionError } = await supabase
        .from(completedInspectionCollectionName)
        .update({
          status, // Use the dynamically determined status
          resolvedAt: new Date().toISOString(),
        })
        .eq("id", inspectionId);

      if (inspectionError) throw inspectionError;

      toast.success(
        `All issues ${
          status === "resolved" ? "resolved" : "pending"
        } and inspection marked as ${status}.`
      );
      setShowAssignTaskModal(false);
      await fetchInspectionDetails();
    } catch (error) {
      console.error("Error resolving issue:", error);
      toast.error("Failed to resolve the issue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setShowAssignTaskModal}>
      <DialogTrigger asChild>
        <Button className="hidden">Open Modal</Button>
      </DialogTrigger>
      <DialogContent className="p-0 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b p-4">
          <DialogTitle>{issueFacility} Issues</DialogTitle>
          <DialogClose asChild>
            <Button
              variant="outline"
              onClick={() => setShowAssignTaskModal(false)}
            >
              X
            </Button>
          </DialogClose>
        </div>

        {inspectionDetails && (
          <div className="px-4">
            <div className="border rounded-lg mt-4">
              {flaggedIssues.map((issue, index) => (
                <div key={index}>
                  <h2 className="font-bold text-lg capitalize bg-gray-100 px-4 py-2">
                    {inspectionDetails.category}
                  </h2>
                  <ul className="mt-2 list-disc list-inside p-4">
                    <li>{issue.issue}</li>
                    {issue.note && (
                      <li>
                        <strong>Note/Comment:</strong> {issue.note}
                      </li>
                    )}

                    <div className="mt-4 flex flex-col items-center w-full">
                      {userRole === "supervisor" ||
                      userRole === "admin" ? null : (
                        <>
                          <label
                            htmlFor={`file-upload-${index}`}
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
                            id={`file-upload-${index}`}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => handleImageChange(e, index)}
                            className="hidden"
                          />
                        </>
                      )}

                      <div className="flex flex-wrap mt-4 gap-4">
                        {issue.incidentImages?.map((image, imgIndex) => (
                          <div key={imgIndex} className="relative">
                            {/* Wrap the image with a clickable link if the user role is supervisor or admin */}
                            {userRole === "supervisor" ||
                            userRole === "admin" ? (
                              <a
                                href={
                                  typeof image === "object"
                                    ? image.preview
                                    : image
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <img
                                  src={
                                    typeof image === "object"
                                      ? image.preview
                                      : image
                                  }
                                  alt={`Preview ${imgIndex}`}
                                  className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                                />
                              </a>
                            ) : (
                              <img
                                src={
                                  typeof image === "object"
                                    ? image.preview
                                    : image
                                }
                                alt={`Preview ${imgIndex}`}
                                className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                              />
                            )}

                            {/* Delete button */}
                            {userRole === "supervisor" ||
                            userRole === "admin" ? null : (
                              <button
                                className="absolute top-0 right-0 bg-white text-red-600 rounded-full p-1"
                                onClick={() =>
                                  handleImageDelete(index, imgIndex)
                                }
                              >
                                <FaRegTrashAlt />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {userRole === "supervisor" || userRole === "admin" ? (
                      <Button
                        className={`${
                          issue.status === "done"
                            ? "bg-[#4CAF50] text-white"
                            : "bg-white text-[#2196F3] border border-[#2196F3]"
                        } text-sm`}
                        onClick={() => handleMarkAsDone(index)}
                      >
                        {issue.status === "done" ? "Fixed" : "Mark as fixed"}
                      </Button>
                    ) : (
                      <Button
                        className="mt-4 bg-[#D22779] text-white"
                        onClick={() => handleUploadToCloudinary(index)}
                        disabled={uploading}
                      >
                        {uploading ? "Uploading..." : "Upload Fix"}
                      </Button>
                    )}
                  </ul>
                </div>
              ))}
            </div>

            {incidentComments.length > 0 ? (
              <div>
                <div className="bg-orange-500 my-4 font-bold p-4 text-xl text-white rounded-lg">
                  Reported Incidents
                </div>
                <div className="border rounded-lg mt-4">
                  {incidentComments.map((incident, index) => (
                    <div key={index}>
                      <h2 className="font-bold text-lg capitalize bg-orange-500 text-white px-4 py-2 rounded-t">
                        {`Incident ${index + 1}`}
                      </h2>
                      <ul className="mt-2 list-disc list-inside p-4">
                        <li>{incident.comment}</li>
                        <div className="flex gap-4 my-2">
                          {(incident.incidentImages || []).map(
                            (url, imgIndex) => (
                              <img
                                key={imgIndex}
                                src={url}
                                alt={`Uploaded ${imgIndex}`}
                                className="w-20 h-20 object-cover rounded-md"
                              />
                            )
                          )}
                        </div>
                        {/* Mark as Done Button */}
                        <Button
                          className={`${
                            incident.status === "done"
                              ? "bg-[#4CAF50] text-white"
                              : "bg-white text-[#2196F3] border border-[#2196F3]"
                          } text-sm`}
                          onClick={() => handleMarkIncidentAsDone(index)}
                        >
                          {incident.status === "done"
                            ? "Fixed"
                            : "Mark as fixed"}
                        </Button>
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-6 bg-white rounded-lg">
              <p className="font-bold text-lg mb-4">Assignment details</p>
              <Table>
                <TableBody>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Assignee</TableCell>
                    <TableCell>
                      {getHandlerName(inspectionDetails.issueHandler)}
                    </TableCell>
                  </TableRow>

                  <TableRow className="border-none mt-1">
                    {inspectionDetails.status !== "resolved" && (
                      <TableCell className="w-full">
                        <Button
                          onClick={() => setShowReassignUI(!showReassignUI)}
                          className={showReassignUI ? "hidden" : ""}
                        >
                          Reassign Issue
                        </Button>
                        {showReassignUI && (
                          <div className="mt-2">
                            <select
                              value={selectedHandler}
                              onChange={(e) =>
                                setSelectedHandler(e.target.value)
                              }
                              className="border p-2 rounded"
                            >
                              <option value="">Select a handler</option>
                              {handlers.map((handler) => (
                                <option key={handler.id} value={handler.id}>
                                  {handler.name}
                                </option>
                              ))}
                            </select>
                            <Button
                              className="mt-2"
                              onClick={handleReassignIssue}
                            >
                              Save
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>

                  <TableRow className="border-none">
                    <TableCell className="font-bold">Status</TableCell>
                    <TableCell>
                      <span
                        className={`${getStatusClass(
                          inspectionDetails.status
                        )} px-4 py-2 rounded-lg border capitalize`}
                      >
                        {inspectionDetails.status || "Pending"}
                      </span>
                    </TableCell>
                  </TableRow>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Facility Name</TableCell>
                    <TableCell>{issueFacility}</TableCell>
                  </TableRow>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Category</TableCell>
                    <TableCell>{inspectionDetails.category}</TableCell>
                  </TableRow>
                  <TableRow className="border-none">
                    <TableCell className="font-bold">Due Date</TableCell>
                    <TableCell>{issueDueDate}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="py-4">
              {userRole === "supervisor" || userRole === "admin" ? (
                <Button
                  className={`bg-[#D22779] text-white ${
                    !isAllDone ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  onClick={handleResolveIssue}
                  disabled={!isAllDone || !isAllCommentsDone || loading}
                >
                  {loading ? "Submitting..." : "Resolve Issue"}
                </Button>
              ) : (
                <Button
                  className={`bg-[#D22779] text-white ${
                    flaggedIssues.some((issue) => !issue.incidentImages)
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                  disabled={uploading}
                  onClick={handleResolveIssue}
                >
                  {uploading ? "Submitting..." : "Submit For Review"}
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AssignTaskModal;
