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
import { collection, getDocs } from "firebase/firestore";
import { ComboBox } from "@/components/ComboBox";
import { ChevronDown } from "lucide-react";
import { GoogleReCaptchaProvider, GoogleReCaptchaCheckbox } from '@google-recaptcha/react';
import { toast } from "sonner";

const formSchema = z.object({
  schedule: z.date({
    required_error: "Date of observation is required",
  }),
});

const Page = () => {
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedFacility, setSelectedFacility] = useState("");
  const router = useRouter();
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [recaptchaReady, setRecaptchaReady] = useState(false);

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
        const facilitiesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setFacilities(facilitiesData);
      } catch (error) {
        console.error("Error fetching pass/fail data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocationsData();
    fetchFacilitiesData();
  }, []);

  const handleRecaptchaChange = (token) => {
    setRecaptchaToken(token);
  };

  const seenNames = new Set();
  const mappedLocations = locations
    .map((location) => ({
      value: location.id,
      name: location.address,
    }))
    .filter(({ name }) => {
      if (seenNames.has(name)) {
        return false; // Skip duplicates
      }
      seenNames.add(name);
      return true; // Include unique names
    });

  const mappedFacilities = facilities.map((facility) => ({
    value: facility.id,
    name: facility.facilityName,
  }));

  const filteredFacilities = selectedLocation
    ? mappedFacilities.filter((facility) => {
        const facilityData = facilities.find((f) => f.id === facility.value);
        const locationName = locations.find(
          (l) => l.address === selectedLocation
        );
        return facilityData?.location === locationName?.address;
      })
    : mappedFacilities;

  const handleLocationChange = (selectedValue) => {
    setSelectedLocation(selectedValue);
  };

  const handleFacilityChange = (selectedValue) => {
    setSelectedFacility(selectedValue);
  };

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      schedule: undefined,
    },
  });

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);

    console.log("Selected files:", files);
  };

  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
  threeDaysAgo.setHours(0, 0, 0, 0);

  const handleSubmit = async (data) => {
    console.log("Form data:", data);
    if (!recaptchaToken) {
      toast.warning("Please complete the reCAPTCHA verification.");
      return;
    }
    setLoading(true);
    try {
      router.push("/anonymous");
    } catch (error) {
      console.error("error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GoogleReCaptchaProvider type="v2-checkbox" siteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}>
    <section className="h-screen p-6 mx-auto flex flex-col gap-4 bg-[#F8F9FA]">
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

      <div className="flex mx-auto bg-white w-full max-w-5xl p-4 h-5/6 rounded-2xl  overflow-y-auto mt-6">
        <div className="flex flex-col gap-2 w-full">
          <p className="text-3xl font-semibold mb-6">
            Anonymous Facility Inspection
          </p>
          <p className="bg-[#FCF2F7] p-2 rounded-l-lg font-bold">
            Inspection Details
          </p>

          <div className="flex flex-col gap-2 rounded-lg w-full max-w-2xl mt-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="space-y-8"
              >
                <ScrollArea className="h-auto">
                  <FormField
                    control={form.control}
                    name="schedule"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">1.</span> Date of Observation
                        </FormLabel>
                        <FormControl>
                          <div className="border rounded-lg">
                            <DatePicker
                              disabledFrom={threeDaysAgo}
                              date={field.value}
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
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="observation"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">2.</span>Observation
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            className="p-2 min-h-[120px]"
                            placeholder="E.g., “The banking hall had a strong foul smell. Staff were not wearing name tags, and the floor was slippery near the ATM.”"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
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
                          <>
                            <label
                              htmlFor={`file-upload`}
                              className="cursor-pointer w-full"
                            >
                              <div className="border p-4 py-6 flex flex-col items-center rounded-lg">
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
                              id={`file-upload`}
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={(e) => handleImageChange(e, index)}
                              className="hidden"
                            />
                          </>
                        </FormControl>
                        <FormDescription className="italic text-sm">
                          Take or upload clear photos that support your
                          observation.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">4.</span>Location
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
                            searchQuery={selectedLocation}
                            value={selectedLocation}
                            onSelect={(selectedValue) =>
                              handleLocationChange(selectedValue)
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
                    name="facility"
                    render={({ field }) => (
                      <FormItem className="mb-5">
                        <FormLabel className="text-lg font-bold">
                          <span className="pr-2">5.</span>Facility
                        </FormLabel>
                        <FormControl>
                          <ComboBox
                            displayIcon={<ChevronDown color="#D22779" />}
                            searchBoxDisable={!selectedLocation}
                            comboBoxData={filteredFacilities}
                            searchQuery={selectedFacility}
                            value={selectedFacility}
                            onSelect={(selectedValue) =>
                              handleFacilityChange(selectedValue)
                            }
                            placeholder="Select facility"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <GoogleReCaptchaCheckbox
                    siteKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                    onVerify={setRecaptchaToken}
                      onLoad={() => setRecaptchaReady(true)}
                  />

                  <Button
                    className="w-full mt-4 mb-10 bg-[#D22779] flex justify-center items-center"
                    size="xl"
                    type="submit"
                    disabled={loading}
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
                </ScrollArea>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </section>
    </GoogleReCaptchaProvider>
  );
};

export default Page;
