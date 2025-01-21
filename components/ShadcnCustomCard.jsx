'use client';

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useNextStep } from 'nextstepjs';

const ShadcnCustomCard = ({
  step,
  currentStep,
  totalSteps,
  nextStep,
  prevStep,
  arrow,
}) => {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [isTourCompleted, setIsTourCompleted] = useState(false); // State for tour completion
  const { startNextStep, closeNextStep } = useNextStep();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = localStorage.getItem("userData");
        if (!data) return;
        const userData = JSON.parse(data);
        const dataId = userData.userId;
        const dataUserRole = userData.role
        setUserId(dataId);

        const tourDocRef = doc(db, "tour-guide", dataId);
        const tourDoc = await getDoc(tourDocRef);
        if(dataUserRole === "admin") {
          if (tourDoc.exists() && tourDoc.data().tourCompleted) {
            startNextStep("firsttour");
          } else {
            startNextStep("firsttour");
          }
        }
        if(dataUserRole === "inspector") {
          if (tourDoc.exists() && tourDoc.data().tourCompleted) {
            startNextStep("inspector");
          } else {
            startNextStep("inspector");
          }
        }
      } catch (error) {
        console.error("Error fetching tour data:", error);
      }
    };
    fetchData();
  }, []);

  const handlePrevStep = () => {
    if (step.prevRoute) {
      router.push(step.prevRoute);
    } else {
      prevStep();
    }
  };

  const handleNextStep = () => {
    if (step.nextRoute && currentStep === totalSteps - 1) {
      router.push(step.nextRoute);
    } else {
      nextStep();
    }
  };

  const handleSkipTour = async () => {
    try {
      if (userId) {
        await setDoc(doc(db, "tour-guide", userId), { tourCompleted: true }, { merge: true });
        setIsTourCompleted(true); // Update local state to hide card
      }
      closeNextStep();
    } catch (error) {
      console.error("Error skipping tour:", error);
    }
  };

  const handleFinishTour = async () => {
    try {
      if (userId) {
        await setDoc(doc(db, "tour-guide", userId), { tourCompleted: true }, { merge: true });
        setIsTourCompleted(true); // Update local state to hide card
      }
      closeNextStep();
    } catch (error) {
      console.error("Error finishing tour:", error);
    }
  };

  if (isTourCompleted) return null; // Prevent rendering the card if tour is completed

  return (
    <section>
      <Card className="min-w-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <p>{step.title}</p>
            {step.icon}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-[#D22779] h-2.5 rounded-full"
              style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            ></div>
          </div>
          <div>{step.content}</div>
          {arrow}
        </CardContent>
        <CardFooter className="flex flex-col">
          {step.showControls && (
            <div className="flex justify-between w-full gap-4">
              <Button
                onClick={handlePrevStep}
                disabled={currentStep === 0}
                variant="outline"
                className="border-[#D22779] text-[#D22779] hover:text-[#D22779]"
              >
                Previous
              </Button>
              <Button onClick={currentStep === totalSteps - 1 ? handleFinishTour : handleNextStep } className="bg-[#D22779]">
                {currentStep === totalSteps - 1 ? 'Finish' : 'Next'}
              </Button>
            </div>
          )}
          {step.showSkip && (
            <Button onClick={handleSkipTour} variant={'ghost'} className="w-full mt-2">
              Skip Tour
            </Button>
          )}
        </CardFooter>
      </Card>
    </section>
  );
};

export default ShadcnCustomCard;
