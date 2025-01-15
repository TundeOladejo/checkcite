'use client';

import { CardComponentProps } from 'nextstepjs';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const ShadcnCustomCard = ({
  step,
  currentStep,
  totalSteps,
  nextStep,
  prevStep,
  skipTour,
  arrow,
}) => {
  const router = useRouter();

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

  return (
    <section>
      <Card className="w-[350px]">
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
        <p>{step.content}</p>
        {arrow}
      </CardContent>
      <CardFooter className="flex flex-col">
        {step.showControls && (
          <div className="flex justify-between w-full">
            <Button
              onClick={handlePrevStep}
              disabled={currentStep === 0}
              variant="outline"
              className="border-[#D22779] text-[#D22779] hover:text-[#D22779]"
            >
              Previous
            </Button>
            <Button onClick={handleNextStep} className="bg-[#D22779]">
              {currentStep === totalSteps - 1 ? 'Finish' : 'Next'}
            </Button>
          </div>
        )}
        {step.showSkip && (
          <Button onClick={skipTour} variant={'ghost'} className="w-full mt-2">
            Skip Tour
          </Button>
        )}
      </CardFooter>
    </Card>
    </section>
  );
};

export default ShadcnCustomCard;
