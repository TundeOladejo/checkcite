"use client";

import { useEffect } from 'react';
import { useNextStep } from 'nextstepjs';

export default function TourManager({ userRole }) {
  const { startNextStep } = useNextStep();

  const startTour = () => {
    if (userRole === "admin") {
      startNextStep("firsttour");
    }
    if (userRole === "supervisor") {
      startNextStep("supervisor");
    }
    if (userRole === "inspector") {
      startNextStep("inspector");
    }
  };

  return { startTour };
}
