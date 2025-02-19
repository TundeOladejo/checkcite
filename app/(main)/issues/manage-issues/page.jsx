"use client";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/firebase";
import {
  doc,
  collection,
  where,
  query,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { toast } from "sonner";
import checklists from "@/components/QuestionsBank";
import IssueAssignment from "@/components/IssueAssignment";
import { fetchFacilityTypes } from '@/lib/fetchFacilityTypes';

const Page = () => {
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [allAssignees, setAllAssignees] = useState([]);
  const [allHandlers, setAllHandlers] = useState([]);
  const [facilityTypes, setFacilityTypes] = useState([]);

  const [selectedFacility, setSelectedFacility] = useState({
    value: "",
    label: "",
  });

  useEffect(() => {
      const loadData = async () => {
        try {
          // fetch facility types
          const fetchedTypes = await fetchFacilityTypes();
          const typesData = fetchedTypes.map(doc => ({
            value: doc.value,
            label: doc.typeName,
          }));
          setFacilityTypes(typesData);
        } catch (error) {
          console.error("Error loading data", error);
        }
      };
  
      loadData();
    }, []);

  const categories = [
    { value: "security", label: "Security" },
    { value: "equipment-&-appliances", label: "Equipment & Appliances" },
    { value: "buildings-&-surroundings", label: "Buildings & Surroundings" },
    { value: "personnel-&-ambience", label: "Personnel & Ambience" },
    {
      value: "health,-safety,-&-environment",
      label: "Health, Safety, & Environment",
    },
    { value: "general", label: "General" },
  ];

  useEffect(() => {
    if (categories && selectedFacility.value) {
      // Find the checklist with the matching facility value
      const checklist = checklists.find(
        (item) => item.type === selectedFacility.value
      );

      if (checklist) {
        // Map over the categories to build filtered questions for each
        const categoryQuestions = categories.reduce((result, category) => {
          const inspectionType = checklist.inspectionType.find(
            (inspection) => inspection.type === category.value
          );

          console.log("inspectionType", inspectionType);

          // Transform each question into an array of objects with value and label
          result[category.value] = inspectionType
            ? inspectionType.questions.map((question) => ({
              category: category.value,
              value: question,
              label: question,
            }))
            : [];

          return result;
        }, {});

        setFilteredQuestions(categoryQuestions);
      }
    }
  }, [selectedFacility.value]);

  const [categoryData, setCategoryData] = useState(
    categories.map((category) => ({
      category: category.value || selectedFacility.value,  // Ensure a valid value for category
      selectedQuestions: [],
      selectedUser: "",
      savedEntries: [],
    }))
  );

  const [facility, setFacility] = useState('')

  const [rowAssignees, setRowAssignees] = useState(
    Array.from({ length: categories.length }, () => ({
      category: null,
      assignees: [],
      selectedOption: "",
    }))
  );

  const [slaTarget, setSlaTarget] = useState({
    taskViewDays: "00",
    taskViewHours: "00",
    taskViewMinutes: "15",
    resolutionDays: "01",
    resolutionHours: "00",
    resolutionMinutes: "00",
  });

  const [reminder, setReminder] = useState({
    taskViewDays: "00",
    taskViewHours: "00",
    taskViewMinutes: "10",
    resolutionDays: "00",
    resolutionHours: "08",
    resolutionMinutes: "00",
  });

  const loadEscalations = async () => {
    if (!selectedFacility.value) {
      toast.error("Please select a facility to load data.");
      return;
    }

    try {
      const escalationDoc = await getDoc(
        doc(db, "escalations", selectedFacility.value)
      );

      if (escalationDoc.exists()) {
        const data = escalationDoc.data();

        setSlaTarget(data.target || slaTarget);
        setReminder(data.reminder || reminder);
        // setEscalationLevels(data.escalationLevels || escalationLevels);

        setRowAssignees(
          (data.users || []).map((user) => ({
            category: user.category || null,
            selectedOption: user.selectedOption || null,
            assignees: [],
          }))
        );

        // Check if categoryData exists, if not, initialize it with a default structure
        const categoryDataFromDb = Array.isArray(data.categoryData)
          ? data.categoryData
          : [];

        const facilityFromDb = data.facility.value
        setFacility(facilityFromDb)

        console.log("Loaded categoryData:", categoryDataFromDb);

        // If categoryData is empty or doesn't exist, fallback to a default empty structure
        setCategoryData(
          categoryDataFromDb.length > 0
            ? categoryDataFromDb.map((item) => ({
              ...item,
              category: item.category,
              selectedQuestions: item.selectedQuestions || [],
              selectedUser: item.selectedUser || "",
              savedEntries: item.savedEntries || [],
            }))
            : categories.map(() => ({
              category: "",
              selectedQuestions: [],
              selectedUser: "",
              savedEntries: [],
            }))
        );

        toast.success("Escalation data loaded successfully!");
      } else {
        toast.info("No data found for the selected facility.");
      }
    } catch (error) {
      console.error("Error loading escalation data:", error);
      toast.error("Failed to load escalation data.");
    }
  };

  useEffect(() => {
    if (selectedFacility.value) {
      loadEscalations();
    }
  }, [selectedFacility.value]);

  const handleSlaChange = (field, value) => {
    setSlaTarget((prev) => ({ ...prev, [field]: value }));
  };

  const handleReminderChange = (field, value) => {
    setReminder((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    const getHandlers = async () => {
      try {
        const q = query(
          collection(db, "invites"),
          where("role", "==", "handler")
        );
        const facilitySnapshot = await getDocs(collection(db, "facilities"));
        const facilityData = facilitySnapshot.docs.reduce((acc, doc) => {
          acc[doc.id] = { type: doc.data().type };
          return acc;
        }, {});

        const querySnapshot = await getDocs(q);
        const handlersData = querySnapshot.docs.map((doc) => {
          const facilitiesWithTypes = (doc.data().facilities || []).map(
            (facilityId) => ({
              id: facilityId.name,
              type: facilityData[facilityId.value]?.type || "Unknown",
            })
          );

          return {
            value: doc.id,
            label: doc.data().name || doc.data().email,
            facilities: facilitiesWithTypes,
          };
        });

        setAllHandlers(handlersData);
      } catch (error) {
        console.error("Error fetching assignees:", error);
      }
    };

    getHandlers();
  }, []);

  useEffect(() => {
    const getAssignees = async () => {
      try {
        const q = query(
          collection(db, "invites"),
          where("role", "!=", "handler")
        );
        const facilitySnapshot = await getDocs(collection(db, "facilities"));
        const facilityData = facilitySnapshot.docs.reduce((acc, doc) => {
          acc[doc.id] = { type: doc.data().type };
          return acc;
        }, {});

        const querySnapshot = await getDocs(q);
        const assigneesData = querySnapshot.docs.map((doc) => {
          const facilitiesWithTypes = (doc.data().facilities || []).map(
            (facilityId) => ({
              id: facilityId.name,
              type: facilityData[facilityId.value]?.type || "Unknown",
            })
          );

          return {
            value: doc.id,
            label: doc.data().name || doc.data().email,
            facilities: facilitiesWithTypes,
          };
        });

        console.log("assigneesData", assigneesData);

        setAllAssignees(assigneesData);
      } catch (error) {
        console.error("Error fetching assignees:", error);
      }
    };

    getAssignees();
  }, []);

  const filteredAssignees = useMemo(() => {
    if (!selectedFacility.value) return [];
    return allAssignees.filter((assignee) =>
      assignee.facilities.some(
        (facility) => facility.type === selectedFacility.value
      )
    );
  }, [selectedFacility, allAssignees]);

  const filteredHandlers = useMemo(() => {
    if (!selectedFacility.value) return [];
    return allHandlers.filter((assignee) =>
      assignee.facilities.some(
        (facility) => facility.type === selectedFacility.value
      )
    );
  }, [selectedFacility, allHandlers]);

  const handleFacilityChange = (value) => {
    setSelectedFacility({
      value: value,
      label: facilityTypes.find((type) => type.value === value)?.label || "",
    });

    // Clear the filtered questions and category data on facility change
    setFilteredQuestions([]);
    setCategoryData(
      categories.map(() => ({
        category: "",
        selectedQuestions: [],
        selectedUser: "",
        savedEntries: [],
      }))
    );
    setRowAssignees(
      Array.from({ length: categories.length }, () => ({
        category: null,
        assignees: [],
        selectedOption: "",
      }))
    );
    setSlaTarget({
      taskViewDays: "00",
      taskViewHours: "00",
      taskViewMinutes: "00",
      resolutionDays: "00",
      resolutionHours: "00",
      resolutionMinutes: "00",
    });
    setReminder({
      taskViewDays: "00",
      taskViewHours: "00",
      taskViewMinutes: "00",
      resolutionDays: "00",
      resolutionHours: "00",
      resolutionMinutes: "00",
    });
  };


  const saveEscalations = async () => {
    try {
      if (!selectedFacility.value) {
        toast.error("Please select a category before saving.");
        return;
      }

      const escalationData = {
        facility: selectedFacility,
        target: slaTarget,
        reminder,
        categoryData,
      };

      // Save the document in Firestore using the selectedFacility value as the document ID
      await setDoc(
        doc(collection(db, "escalations"), selectedFacility.value),
        escalationData
      );

      toast.success("Changes saved successfully!");
    } catch (error) {
      console.error("Error saving escalations:", error);
      toast.error("Failed to save changes.");
    }
  };

  return (
    <section className="h-full">
      <div className="container">
        <div id="tour1-step11" className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2">
            <Label className="text-lg font-bold">Facility Type</Label>
            <Select
              value={selectedFacility.value}
              onValueChange={handleFacilityChange}
            >
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Select facility type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Facility Types</SelectLabel>
                  {facilityTypes.map((type, index) => (
                    <SelectItem
                      key={index}
                      value={type.value}
                      label={type.label}
                    >
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* <div> */}
            <div className="flex justify-between md:justify-end gap-4">
              <Button id="tour1-step13"
                className="bg-[#D22779]"
                size="xl"
                onClick={saveEscalations}
              >
                Save Changes
              </Button>
              <Button variant="outline" size="xl">
                Reset
              </Button>
            </div>
          {/* </div> */}
        </div>

        <div className="space-y-6 mt-8">
          <div
            className={`${selectedFacility.value != "" ? "border rounded-lg p-4" : "hidden"
              }`}
          >
            <p className="text-xl font-bold capitalize">
              {selectedFacility.value.replace(/-/g, " ")}
            </p>
          </div>
        </div>

        {selectedFacility.value && (
          <div id="tour1-step12" className="space-y-6 mt-8 ">
            {/* SLA target section */}
            <div className="border rounded-lg">
              <div className="p-4 border-b">
                <h2 className="text-xl font-bold">SLA Target</h2>
                <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                  Set and update the timeframe allowed for issue interaction and
                  resolution.
                </p>
              </div>
              <div className="space-y-4 p-4">
                <div className="flex items-center space-x-4 text-sm">
                  <Label>An assignee must open and view their task within</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={slaTarget.taskViewDays}
                    onChange={(e) =>
                      handleSlaChange("taskViewDays", e.target.value)
                    }
                  />
                  <Label>day(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={slaTarget.taskViewHours}
                    onChange={(e) =>
                      handleSlaChange("taskViewHours", e.target.value)
                    }
                  />
                  <Label>hour(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="15"
                    value={slaTarget.taskViewMinutes}
                    onChange={(e) =>
                      handleSlaChange("taskViewMinutes", e.target.value)
                    }
                  />
                  <Label>minute(s).</Label>
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <Label>Resolution must be provided within</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="01"
                    value={slaTarget.resolutionDays}
                    onChange={(e) =>
                      handleSlaChange("resolutionDays", e.target.value)
                    }
                  />
                  <Label>day(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={slaTarget.resolutionHours}
                    onChange={(e) =>
                      handleSlaChange("resolutionHours", e.target.value)
                    }
                  />
                  <Label>hour(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={slaTarget.resolutionMinutes}
                    onChange={(e) =>
                      handleSlaChange("resolutionMinutes", e.target.value)
                    }
                  />
                  <Label>minute(s).</Label>
                </div>
              </div>
            </div>
            {/* Reminder section */}
            <div className="border rounded-lg">
              <div className="p-4 border-b">
                <h2 className="text-xl font-bold">Send a reminder</h2>
                <p className="mt-1 truncate text-sm md:text-md leading-5 text-gray-500">
                  Decide when to notify users about tasks.
                </p>
              </div>
              <div className="space-y-4 p-4">
                <div className="flex items-center space-x-4 text-sm">
                  <Label>
                    When the SLA for opening and viewing task is within
                  </Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={reminder.taskViewDays}
                    onChange={(e) =>
                      handleReminderChange("taskViewDays", e.target.value)
                    }
                  />
                  <Label>day(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={reminder.taskViewHours}
                    onChange={(e) =>
                      handleReminderChange("taskViewHours", e.target.value)
                    }
                  />
                  <Label>hour(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="10"
                    value={reminder.taskViewMinutes}
                    onChange={(e) =>
                      handleReminderChange("taskViewMinutes", e.target.value)
                    }
                  />
                  <Label>minute(s)</Label>
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <Label>When the SLA for task resolution is within</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={reminder.resolutionDays}
                    onChange={(e) =>
                      handleReminderChange("resolutionDays", e.target.value)
                    }
                  />
                  <Label>day(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="08"
                    value={reminder.resolutionHours}
                    onChange={(e) =>
                      handleReminderChange("resolutionHours", e.target.value)
                    }
                  />
                  <Label>hour(s)</Label>
                  <Input
                    type="text"
                    className="w-10 h-10 p-2"
                    placeholder="00"
                    value={reminder.resolutionMinutes}
                    onChange={(e) =>
                      handleReminderChange("resolutionMinutes", e.target.value)
                    }
                  />
                  <Label>minute(s)</Label>
                </div>
              </div>
            </div>

            <div>
              {/* Issues Resolution Assignment */}
              <IssueAssignment
                categories={categories}
                filteredQuestions={filteredQuestions}
                filteredAssignees={filteredAssignees}
                filteredHandlers={filteredHandlers}
                categoryData={categoryData}
                setCategoryData={setCategoryData}
                facility={facility}
                setFacility={setFacility}
                facilityType={selectedFacility.value}
              />
            </div>

          </div>
        )}
      </div>
    </section>
  );
};

export default Page;
