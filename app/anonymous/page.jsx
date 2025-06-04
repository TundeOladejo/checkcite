"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import DatePicker from "@/components/DatePicker";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { db } from "@/lib/firebase";
import { ComboBox } from "@/components/ComboBox";
import { ChevronDown } from "lucide-react";
import {
  GoogleReCaptchaProvider,
  GoogleReCaptchaCheckbox,
} from "@google-recaptcha/react";
import { toast } from "sonner";
import { FaRegTrashAlt } from "react-icons/fa";
import { fetchOrganizationId } from "@/lib/fetchOrganizationId";
import {
  doc,
  collection,
  getDocs,
  writeBatch,
  limit,
  query,
  orderBy,
} from "firebase/firestore";
import uploadImages from "@/lib/uploadImages";

const formSchema = z.object({
  schedule: z.coerce.date({
    required_error: "Date of observation is required",
  }),
  observation: z
    .string()
    .min(1, "Observation is required")
    .max(1000, "Observation too long"),
  selectedLocation: z.string().min(1, "Location is required"),
  selectedFacility: z.string().min(1, "Facility is required"),
});

const Page = () => {
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const router = useRouter();
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [recaptchaReady, setRecaptchaReady] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    const fetchLocationsData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "locations"));
        const locationsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setLocations(locationsData);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchFacilitiesData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "facilities"));
        const facilitiesData = querySnapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((facility) => facility.organizationId); // Filter out missing orgId
        setFacilities(facilitiesData);
      } catch (error) {
        console.error("Error fetching facilities data:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchOrganizationsData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "organizations"));
        const organizationsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setOrganizations(organizationsData);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocationsData();
    fetchFacilitiesData();
    fetchOrganizationsData();
  }, []);

  const seenNames = new Set();
  const mappedLocations = locations
    .filter((location) =>
      facilities.some((facility) => facility.location === location.address)
    )
    .map((location) => ({
      value: location.id,
      name: location.address,
    }))
    .filter(({ name }) => {
      if (seenNames.has(name)) {
        return false;
      }
      seenNames.add(name);
      return true;
    });

  const seenFacilityNames = new Set();

  const mappedFacilities = facilities
    .map((facility) => ({
      value: facility.id,
      name: facility.facilityName,
    }))
    .filter(({ name }) => {
      if (seenFacilityNames.has(name)) {
        return false; // Skip duplicates
      }
      seenFacilityNames.add(name);
      return true; // Include unique names
    });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      schedule: new Date(),
      observation: "",
      selectedImages: [],
      selectedFacility: "",
      selectedLocation: "",
    },
  });

  const selectedLocation = form.watch("selectedLocation");
  const selectedFacility = form.watch("selectedFacility");

  const watchSchedule = form.watch("schedule");
  const watchObservation = form.watch("observation");

  const formValid =
    watchSchedule &&
    watchObservation?.trim() !== "" &&
    selectedLocation !== "" &&
    selectedFacility !== "";

    const filteredFacilities = selectedLocation
    ? mappedFacilities.filter((facility) => {
        const facilityData = facilities.find((f) => f.id === facility.value);
        const locationName = locations.find(
          (l) => l.address === selectedLocation
        );
        return (
          facilityData?.location === locationName?.address &&
          facilityData?.organizationId
        );
      })
    : mappedFacilities.filter((facility) => {
        const facilityData = facilities.find((f) => f.id === facility.value);
        return facilityData?.organizationId;
      });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = files.slice(0, 3 - selectedImages.length); // limit total to 3
    const withPreviews = newFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => [...prev, ...withPreviews]);
  };

  const removeImage = (indexToRemove) => {
    setSelectedImages((prev) => {
      const updated = [...prev];
      updated.splice(indexToRemove, 1);
      return updated;
    });
  };

  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);

  const getNextReportSerialNumber = async () => {
    try {
      const reportsQuery = query(
        collection(db, "reportedIncidents"),
        orderBy("serialNumber", "desc"),
        limit(1)
      );
      const snapshot = await getDocs(reportsQuery);

      if (!snapshot.empty) {
        const lastSerialNumber = snapshot.docs[0].data().serialNumber;
        const numericPart = parseInt(lastSerialNumber.split("-")[1], 10);
        return numericPart + 1;
      }

      // Start from 1 if there are no documents
      return 1;
    } catch (error) {
      console.error("Error fetching serial number:", error);
      throw new Error("Failed to generate serial number.");
    }
  };

  const saveReportIncidents = async (data) => {
    try {
      setLoading(true);

      const uploadedImageUrls = await uploadImages(data.selectedImages);

      const selectedFacilityData = facilities.find(
        (facility) => facility.facilityName === selectedFacility
      );

      const organizationData = organizations.find(
        (organization) =>
          organization.organizationId === selectedFacilityData?.organizationId
      );

      const reporteeEmail = organizationData?.groupEmail;

      const startingSerialNumber = await getNextReportSerialNumber();
      const formattedSerialNumber = `RPT-${String(
        startingSerialNumber
      ).padStart(3, "0")}`;

      const reportData = {
        facility: {
          name: selectedFacilityData?.facilityName,
          value: selectedFacilityData?.id,
        },
        type: "Anonymous",
        status: "pending",
        serialNumber: formattedSerialNumber,
        reportedAt: data.schedule,
        createdAt: new Date(),
        reportee: reporteeEmail,
        comment: data.observation,
        images: uploadedImageUrls,
        organizationId: organizationData.organizationId,
        reportedFrom: "Anonymous Inspection",
        isReassigned: "no",
      };

      console.log("reportData", reportData);

      const batch = writeBatch(db);
      const newReportRef = doc(collection(db, "reportedIncidents"));
      batch.set(newReportRef, reportData);
      await batch.commit();

      await fetch("/api/anonymous-incident-mail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reportee: reportData.reportee,
          serialNumber: reportData.serialNumber,
          schedule: data.schedule,
          location: data.selectedLocation,
          facility: data.selectedFacility,
          issue: data.observation,
        }),
      });

      return true;
    } catch (error) {
      console.error("Error saving report:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    const finalData = {
      ...data,
      selectedImages,
      selectedLocation,
      selectedFacility,
      recaptchaToken,
    };

    // if (!recaptchaToken) {
    //   toast.warning("Please complete the reCAPTCHA verification.");
    //   return;
    // }

    setLoading(true);
    try {
      const success = await saveReportIncidents(finalData);
      if (success) {
        toast.success("Report submitted successfully!");
        setShowSuccessModal(true);
      }
    } catch (error) {
      console.error("Submission error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GoogleReCaptchaProvider
      type="v2-checkbox"
      siteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
    >
      <section className="h-screen p-6 mx-auto flex flex-col gap-4 bg-[#F8F9FA] overflow-y-auto">
        <div className="container mx-auto flex gap-12 items-center justify-between md:justify-start">
          <Link href="/">
            <Image
              src={"/logo.svg"}
              width={144}
              height={65}
              alt="checkCITE's logo"
            />
          </Link>
        </div>

        <div className="flex mx-auto bg-white w-full max-w-2xl rounded-2xl mt-6">
          <div className="flex flex-col gap-2 w-full">
            <p className="bg-[#FCF2F7] text-2xl md:text-3xl font-semibold rounded-t-2xl p-4 mb-6">
              Anonymous Inspection
            </p>

            <div className="flex flex-col gap-2 rounded-lg w-full max-w-2xl p-4">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-8"
                >
                  <FormField
                    control={form.control}
                    name="schedule"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">1.</span> When Did You Notice
                          This?
                        </FormLabel>
                        <FormControl>
                          <div className="border rounded-lg">
                            <DatePicker
                              disabledFrom={threeDaysAgo}
                              disableFuture={true}
                              date={field.value}
                              preselectToday={true}
                              displayIcon={
                                <Image
                                  src={"/icons/calendar.svg"}
                                  width={24}
                                  height={24}
                                  alt="calendar icon"
                                />
                              }
                              onChange={field.onChange}
                              placeholder="Select date"
                              datePickerClass="h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                        <FormDescription className="italic text-sm">
                          Select the exact date the observation occurred. Only
                          today and up to 3 days earlier are allowed.
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="observation"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">2.</span>What Did You Observe?
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            className="p-2 min-h-[120px]"
                            placeholder="E.g., “The banking hall had a strong foul smell. Staff were not wearing name tags, and the floor was slippery near the ATM.”"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                        <FormDescription className="italic text-sm">
                          Describe clearly what you observed. Be specific to
                          help the facility address the issue.
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="images"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">3.</span>Upload Images
                          (Optional)
                        </FormLabel>
                        <FormControl>
                          <div className="mt-4 flex flex-col items-center w-full">
                            <label
                              htmlFor="file-upload"
                              className="cursor-pointer w-full"
                            >
                              <div className="border p-4 py-8 flex flex-col items-center rounded-lg">
                                <Image
                                  src={"/icons/upload.svg"}
                                  width={55}
                                  height={55}
                                  alt="upload icon"
                                />
                                <span className="py-2 font-bold">
                                  Drag and drop files here or{" "}
                                  <span className="text-sky-600 underline">
                                    select files
                                  </span>
                                </span>
                                <span className="text-sm font-thin text-[#3B525E]">
                                  Accepted formats: ..jpg, .png, .heic | Max 3
                                  images
                                </span>
                              </div>
                            </label>
                            <Input
                              id="file-upload"
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={handleImageChange}
                              disabled={selectedImages.length >= 3}
                            />
                          </div>
                        </FormControl>

                        {/* Previews */}
                        <div className="flex flex-wrap mt-4 gap-4">
                          {selectedImages.map((image, index) => (
                            <div key={index} className="relative">
                              <img
                                src={image.preview}
                                alt={`Preview ${index}`}
                                className="max-w-[150px] max-h-[100px] object-cover rounded-md"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute -top-2 -right-2 bg-white text-red-600 rounded-full shadow-md p-1 hover:bg-gray-100"
                                title="Remove"
                              >
                                <FaRegTrashAlt size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                        <FormDescription className="italic text-sm">
                          Take or upload clear photos that support your
                          observation.
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="selectedLocation"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">4.</span>Where Did You Notice
                          This?
                        </FormLabel>
                        <FormControl>
                          <ComboBox
                            displayIcon={
                              <Image
                                src={"/icons/search-status.svg"}
                                width={24}
                                height={24}
                                alt="search-status icon"
                              />
                            }
                            comboBoxData={mappedLocations}
                            searchQuery={field.value}
                            value={field.value}
                            onSelect={(val) =>
                              form.setValue("selectedLocation", val)
                            }
                            placeholder="Select location"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="selectedFacility"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">5.</span>At What Facility Did
                          You Notice This?
                        </FormLabel>
                        <FormControl>
                          <ComboBox
                            displayIcon={<ChevronDown color="#D22779" />}
                            searchBoxDisable={!selectedLocation}
                            comboBoxData={filteredFacilities}
                            searchQuery={field.value}
                            value={field.value}
                            onSelect={(val) =>
                              form.setValue("selectedFacility", val)
                            }
                            placeholder="Select facility"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <GoogleReCaptchaCheckbox
                    onVerify={setRecaptchaToken}
                    onLoad={() => setRecaptchaReady(true)}
                  />

                  <Button
                    className="w-full mt-4 mb-10 bg-[#D22779] flex justify-center items-center"
                    size="xl"
                    type="submit"
                    disabled={!formValid || loading}
                  >
                    {loading ? (
                      <span className="relative flex h-4 w-4 mr-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-50 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-slate-200"></span>
                      </span>
                    ) : (
                      "Submit"
                    )}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </div>

        {showSuccessModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-md p-6 w-full text-center m-4">
              <h2 className="text-2xl font-bold text-green-600 mb-4">
                Report Submitted Successfully!
              </h2>
              <p className="mb-6">
                Would you like to submit another anonymous inspection?
              </p>
              <div className="flex justify-center gap-4">
                <Button
                  className="bg-[#D22779]"
                  onClick={() => {
                    form.reset(); // reset form fields
                    setSelectedImages([]); // clear selected images
                    setRecaptchaToken(null); // reset recaptcha if needed
                    setShowSuccessModal(false); // close modal
                  }}
                >
                  Create Another
                </Button>
                <Button variant="outline" onClick={() => router.push("/")}>
                  Leave Page
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>
    </GoogleReCaptchaProvider>
  );
};

export default Page;
