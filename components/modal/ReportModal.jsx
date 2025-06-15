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
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import getStatusClass from "@/lib/getStatusClass";
import { IoCloudUpload } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import { fetchAssignees } from "@/lib/fetchAssignees";

const ReportModal = ({
  rowId,
  open,
  inspectionId,
  issueFacility,
  setShowReportModal,
}) => {
  const [flaggedIssues, setFlaggedIssues] = useState([]);
  const [incident, setIncident] = useState([]);
  const [incidentComment, setIncidentComment] = useState([]);
  const [incidentImages, setIncidentImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState({});
  const [userRole, setUserRole] = useState("");
  const [reportee, setReportee] = useState("");
  const [availableReportees, setAvailableReportees] = useState([]);
  const router = useRouter();
  const supabase = createClient();

  // Fetch data from Supabase
  const fetchIncidentDetails = async () => {
    const role = localStorage.getItem("userRole");
    if (open && rowId) {
      try {
        const { data, error } = await supabase
          .from("ReportedIncident")
          .select("*")
          .eq("id", rowId)
          .single();

        if (data) {
          setIncident(data);
          setIncidentImages(data.images || []);
          setIncidentComment(data.comment || []);
          setReportee(data.reportee || "");
        }
        if (error) throw error;
      } catch (error) {
        console.error("Error fetching document: ", error);
      }
    }
    setUserRole(role);
    fetchAvailableReportees();
  };

  const fetchAvailableReportees = async () => {
    try {
      const reporters = await fetchAssignees();
      setAvailableReportees(reporters);
    } catch (error) {
      console.error("Error fetching reporters:", error);
    }
  };

  useEffect(() => {
    fetchIncidentDetails();
  }, [open, rowId]);

  useEffect(() => {
    const newPreviewUrls = {};
    if (incident.fixImages) {
      newPreviewUrls[index] = incident.fixImages.map((image) =>
        image instanceof File ? URL.createObjectURL(image) : null
      );
    }
    setPreviewUrls(newPreviewUrls);

    // Clean up object URLs
    return () => {
      Object.values(newPreviewUrls)
        .flat()
        .forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleAssignReportee = async () => {
    if (!reportee) {
      toast.error("Please select a reportee");
      return;
    }

    try {
      const { error } = await supabase
        .from("ReportedIncident")
        .update({
          reportee,
          assignedAt: new Date().toISOString(),
          isReassigned: true
        })
        .eq("id", rowId);

      if (error) throw error;
      
      toast.success("Reporter assigned successfully");
      router.refresh();
    } catch (error) {
      console.error("Error assigning reporter:", error);
      toast.error("Failed to assign reporter");
    }
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);

    setIncident((prevIncident) => {
      const updatedIncident = { ...prevIncident };

      if (!updatedIncident.fixImages) {
        updatedIncident.fixImages = [];
      }

      const newImages = files.slice(0, 3);

      const uniqueNewImages = newImages.filter(
        (file) =>
          !updatedIncident.fixImages.some(
            (existingImage) => existingImage.file.name === file.name
          )
      );

      const newImageObjects = uniqueNewImages.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      }));

      updatedIncident.fixImages = [
        ...updatedIncident.fixImages,
        ...newImageObjects,
      ];

      return updatedIncident;
    });
  };

  const handleImageDelete = (imageIndex) => {
    setIncident((prevIncident) => {
      return {
        ...incident,
        fixImages:
          incident.fixImages?.filter((_, idx) => idx !== imageIndex) || [],
      };
    });
  };

  const handleUploadToSupabase = async () => {
    if (!incident?.fixImages || incident.fixImages.length === 0) {
      toast.error("Please select at least one image to upload for this issue.");
      return;
    }

    try {
      setUploading(true);
      const uploadedImageUrls = [];

      for (const image of incident.fixImages) {
        const filePath = `incidents/${rowId}/${image.file.name}`;
        
        const { data, error } = await supabase.storage
          .from('incident-images')
          .upload(filePath, image.file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('incident-images')
          .getPublicUrl(filePath);

        uploadedImageUrls.push(publicUrl);
      }

      const { error } = await supabase
        .from("ReportedIncident")
        .update({ fixImages: uploadedImageUrls })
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

  const handleMarkIncidentAsDone = async () => {
    const updatedIncident = {
      ...incident,
      fixStatus: incident.fixStatus === "done" ? "not-done" : "done"
    };
    
    setIncident(updatedIncident);
    await saveIncidentStatusToSupabase(updatedIncident);
  };

  const saveIncidentStatusToSupabase = async (updatedIncident) => {
    try {
      const { error } = await supabase
        .from("ReportedIncident")
        .update({
          ...updatedIncident,
          reportee: reportee || updatedIncident.reportee,
        })
        .eq("id", rowId);

      if (error) throw error;
    } catch (error) {
      console.error("Error saving incident status: ", error);
      toast.error("Failed to save incident status.");
    }
  };

  const saveStatusToSupabase = async (updatedIncident) => {
    try {
      await supabase
        .from("CompletedInspection")
        .update({ incident_comment: updatedIncident })
        .eq("id", inspectionId);

      await supabase
        .from("ReportedIncident")
        .update(updatedIncident)
        .eq("id", rowId);
    } catch (error) {
      console.error("Error saving status: ", error);
      toast.error("Failed to save status.");
    }
  };

  const isAllDone = incident.fixStatus === "done";

  const handleResolveIssue = async () => {
    if (!rowId) {
      console.error("Inspection ID is undefined.");
      toast.error("Inspection ID is missing.");
      return;
    }

    if (userRole === "admin" && !isAllDone) {
      toast.error("Please resolve all issues!");
      return;
    }

    const status =
      userRole === "supervisor"
        ? "pending"
        : userRole === "admin"
        ? "resolved"
        : "pending";

    try {
      setLoading(true);

      await supabase
        .from("reported_incidents")
        .upsert({
          id: rowId,
          reportee: incident.reportee,
          reportedAt: incident.reportedAt,
          facility: incident.facility,
          comment: incident.comment,
          inspection_id: incident.inspection_id,
          status,
          type: incident.type,
          resolvedAt: new Date().toISOString(),
          serialNumber: incident.serialNumber,
          organizationId: incident.organizationId,
          fixImages: incident.fixImages,
        });

      await supabase
        .from("completed_inspections")
        .update({
          status,
          resolvedAt: new Date().toISOString(),
        })
        .eq("id", inspectionId);

      toast.success(
        `All issues ${
          status === "resolved" ? "resolved" : "pending"
        } and inspection marked as ${status}.`
      );
      setShowReportModal(false);
      await fetchIncidentDetails();
    } catch (error) {
      console.error("Error resolving issue:", error);
      toast.error("Failed to resolve the issue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setShowReportModal}>
      <DialogTrigger asChild>
        <Button className="hidden">Open Modal</Button>
      </DialogTrigger>
      <DialogContent className="p-0 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b p-4">
          <DialogTitle className="capitalize">
            {issueFacility} Issues
          </DialogTitle>
          <DialogClose asChild>
            <Button variant="outline" onClick={() => setShowReportModal(false)}>
              X
            </Button>
          </DialogClose>
        </div>

        <div className="px-4">
          <div>
            <h2 className="font-bold text-lg capitalize bg-orange-500 text-white px-4 py-2 rounded-t">
              Incident
            </h2>
            <ul className="mt-2 list-disc list-inside p-4">
              <li>{incidentComment}</li>
            </ul>

            <div className="flex flex-wrap mt-4 gap-4">
              {incident.status !== "resolved" &&
                incidentImages?.map((image, imgIndex) => (
                  <div key={imgIndex} className="relative">
                    {(userRole === "supervisor" || userRole === "admin") ? (
                      <a
                        href={typeof image === "object" ? image.preview : image}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={
                            typeof image === "object" ? image.preview : image
                          }
                          alt={`Preview ${imgIndex}`}
                          className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                        />
                      </a>
                    ) : (
                      <img
                        src={typeof image === "object" ? image.preview : image}
                        alt={`Preview ${imgIndex}`}
                        className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                      />
                    )}
                  </div>
                ))}
            </div>

            <div className="mt-4 flex flex-col items-center w-full">
              {userRole === "supervisor" && incident.status !== "resolved" && (
                <div>
                  <label
                    htmlFor={`file-upload`}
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
                    id={`file-upload`}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleImageChange(e)}
                    className="hidden"
                  />
                </div>
              )}

              <div className="flex flex-wrap mt-4 gap-4 mb-4">
                {incident.fixImages?.map((image, imgIndex) => (
                  <div key={imgIndex} className="relative">
                    {(userRole === "supervisor" || userRole === "admin") ? (
                      <a
                        href={typeof image === "object" ? image.preview : image}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={
                            typeof image === "object" ? image.preview : image
                          }
                          alt={`Preview ${imgIndex}`}
                          className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                        />
                      </a>
                    ) : (
                      <img
                        src={typeof image === "object" ? image.preview : image}
                        alt={`Preview ${imgIndex}`}
                        className="max-w-[150px] max-h-[80px] object-cover rounded-md"
                      />
                    )}

                    {userRole === "supervisor" && (
                      <button
                        className="absolute top-0 right-0 bg-white text-red-600 rounded-full p-1"
                        onClick={() => handleImageDelete(imgIndex)}
                      >
                        <FaRegTrashAlt />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {userRole === "admin" ? (
              <Button
                className={`${
                  incident.fixStatus === "done"
                    ? "bg-[#4CAF50] text-white"
                    : "bg-white text-[#2196F3] border border-[#2196F3]"
                } text-sm`}
                onClick={() => handleMarkIncidentAsDone()}
              >
                {incident.fixStatus === "done" ? "Fixed" : "Mark as fixed"}
              </Button>
            ) : (
              <Button
                className="mt-4 bg-[#D22779] text-white"
                onClick={() => handleUploadToSupabase()}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Upload Fix"}
              </Button>
            )}
          </div>

          <div className="mt-6 bg-white rounded-lg">
            <p className="font-bold text-lg mb-4">Assignment details</p>
            <Table>
              <TableBody>
                <TableRow className="border-none">
                  <TableCell className="font-bold">Status</TableCell>
                  <TableCell>
                    <span
                      className={`${getStatusClass(
                        incident.status
                      )} px-4 py-2 rounded-lg border capitalize`}
                    >
                      {incident.status || "Pending"}
                    </span>
                  </TableCell>
                </TableRow>
                <TableRow className="border-none">
                  <TableCell className="font-bold">Facility Name</TableCell>
                  <TableCell className="capitalize">{issueFacility}</TableCell>
                </TableRow>
                <TableRow className="border-none">
                  <TableCell className="font-bold">Assign To</TableCell>
                  <TableCell>
                    {userRole === "admin" ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={reportee}
                          onChange={(e) => setReportee(e.target.value)}
                          className="border rounded p-1 bg-white text-black"
                        >
                          <option value="">Select Reportee</option>
                          {availableReportees.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.email}
                            </option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          onClick={handleAssignReportee}
                          disabled={!reportee || reportee === incident.reportee}
                          className="bg-[#D22779] text-white"
                        >
                          Assign
                        </Button>
                      </div>
                    ) : (
                      <span>{incident.reportee || "Not assigned"}</span>
                    )}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="py-4">
            {userRole === "admin" ? (
              <Button
                className={`bg-[#D22779] text-white ${
                  !isAllDone ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={handleResolveIssue}
                disabled={!isAllDone || loading}
              >
                {loading ? "Submitting..." : "Resolve Issue"}
              </Button>
            ) : (
              <Button
                className={`bg-[#D22779] text-white`}
                disabled={uploading}
                onClick={handleResolveIssue}
              >
                {uploading ? "Submitting..." : "Submit For Review"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportModal;