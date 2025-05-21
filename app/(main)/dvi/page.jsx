"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TypePage from "@/components/dvi-pages/TypePage";
import VehiclesPage from "@/components/dvi-pages/VehiclesPage";
import { useEffect, useState } from "react";
import CategoriesPage from "@/components/dvi-pages/CategoriesPage";
import InspectionPage from "@/components/dvi-pages/InspectionPage";
import IssuesPage from "@/components/dvi-pages/IssuesPage";
import ExportReport from "@/components/dvi-comps/ExportReport";
import { fetchDviInspections } from "@/lib/fetchDviInspections";
import { fetchLocations } from "@/lib/fetchLocations";
import { fetchDviTypes } from "@/lib/fetchDviTypes";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";

let itemsDropdown = [];

const Page = () => {
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState([]);
  const [issues, setIssues] = useState([]);
  const [inspectionScores, setInspectionScores] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [selectedValues, setSelectedValues] = useState(
    itemsDropdown.map(() => "")
  );
  const [facilityTypeOptions, setFacilityTypeOptions] = useState([]);

  useEffect(() => {
    const storedUserRole = localStorage.getItem("userRole");
    setUserRole(storedUserRole);
  });

  const fetchInspectionsData = async () => {
    const role = localStorage.getItem("userRole");
    const email = localStorage.getItem("userEmail");
    setUserRole(role);
    setUserEmail(email);

    try {
      let inspectionsList = await fetchDviInspections();
      // Filter inspections if the user is an inspector
      if (role === "inspector") {
        inspectionsList = inspectionsList.filter(
          (inspection) => inspection.assignee?.name === email
        );
      }

      const currentDate = new Date().toISOString().split("T")[0];

      const updatedInspections = inspectionsList.map((inspection) => {
        const { schedule: scheduleDate, status } = inspection;
        let newStatus = status;

        // If the schedule date is in the past and the status is not completed or flagged
        if (
          scheduleDate < currentDate &&
          status !== "completed" &&
          status !== "flagged"
        ) {
          newStatus = "past-due";
        }
        // If the schedule date is today and the status is not completed or flagged
        else if (
          scheduleDate === currentDate &&
          status !== "completed" &&
          status !== "flagged"
        ) {
          newStatus = "ongoing";
        }

        // If the status is completed or flagged, don't change it
        return { ...inspection, status: newStatus };
      });

      setInspections(updatedInspections);

      // Sync with Firestore only for changed statuses
      await Promise.all(
        updatedInspections.map(async (inspection) => {
          const originalInspection = inspectionsList.find(
            (i) => i.id === inspection.id
          );
          if (
            originalInspection &&
            inspection.status !== originalInspection.status
          ) {
            await updateDoc(doc(db, "dviInspections", inspection.id), {
              status: inspection.status,
            });
          }
        })
      );
    } catch (error) {
      console.error("Error fetching inspections:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInspectionScores = async () => {
    try {
      const scoresCollection = collection(db, "dvi-completed-inspection");
      const scoresSnapshot = await getDocs(scoresCollection);
      const scoresList = scoresSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setInspectionScores(scoresList); // Store scores in state
    } catch (error) {
      console.error("Error fetching inspection scores:", error);
    }
  };

  const fetchFacilitiesData = async () => {
    try {
      const data = await fetchLocations();
      setFacilities(data);
    } catch (error) {
      console.error("Error fetching pass/fail data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFacilitiesTypeData = async () => {
    try {
      const data = await fetchDviTypes();
      setFacilityTypeOptions(data);
    } catch (error) {
      console.error("Error fetching pass/fail data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspectionsData();
    fetchInspectionScores();
    fetchFacilitiesData();
    fetchFacilitiesTypeData();
  }, []);

  const combinedData = inspections.map((inspection) => {
    const scoreData = inspectionScores.find(
      (score) => score.inspectionId === inspection.id
    ); // Match score with inspection
    return {
      ...inspection,
      score: scoreData ? scoreData.score : "N/A", // Use N/A if score not found
    };
  });

  const mappedLocations = facilities.map((location) => ({
    value: location.id,
    name: location.address,
  }));

  const mappedFacilityTypes = facilityTypeOptions.map((facility) => ({
    value: facility.value,
    name: facility.typeName,
  }));

  itemsDropdown = [
    {
      value: "All Locations",
      label: "All Locations",
      options: mappedLocations,
    },
    // {
    //   value: "Select Facility Type",
    //   label: "Facility Type",
    //   options: mappedFacilityTypes,
    // },
    // {
    //   value: "Select Location",
    //   label: "Location",
    //   options: mappedLocation,
    // },
  ];

  return (
    <section className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <p className="text-xl font-semibold leading-6 text-gray-900">
            Digital Vehicle Inspection
          </p>
          <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
            Monitor vehicle inspection results, issue resolutions, and track operational
            health at a glance
          </p>
        </div>

        {userRole !== "inspector" && (
        <ExportReport combinedData={combinedData}
          issues={issues}
          mappedFacilityTypes={mappedFacilityTypes}
          mappedLocation={mappedLocations} />
        )}
      </div>
      <div className="container max-w-sm md:max-w-full">
        <Tabs
          defaultValue={userRole === "admin" ? "types" : "inspections"}
          className=""
        >
          <TabsList className="grid md:gap-4 grid-cols-5 w-full md:max-w-md">
            <TabsTrigger value="inspections">Inspections</TabsTrigger>
            {userRole === "admin" ? (
              <>
                <TabsTrigger value="types">Types</TabsTrigger>
                <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
                <TabsTrigger value="categories">Categories</TabsTrigger>
              </>

            ) : null}
            <TabsTrigger value="issues">DVI Issues</TabsTrigger>
          </TabsList>

          <TabsContent value="vehicles">
            <VehiclesPage />
          </TabsContent>

          <TabsContent value="types">
            <TypePage />
          </TabsContent>

          <TabsContent value="categories">
            <CategoriesPage />
          </TabsContent>

          <TabsContent value="inspections">
            <InspectionPage />
          </TabsContent>

          <TabsContent value="issues">
            <IssuesPage />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Page;
