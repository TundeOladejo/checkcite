import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/landing-page/PageHeader";
import HeroSection from "@/components/landing-page/HeroSection";
import OurServices from "@/components/landing-page/OurServices";
import UniqueProcess from "@/components/landing-page/UniqueProcess";
import FacilityTypes from "@/components/landing-page/FacilityTypes";
import StepsSection from "@/components/landing-page/StepsSection";
import PageFooter from "@/components/landing-page/PageFooter";

export default function Home() {
  return (
    <main className="h-full">
      <PageHeader />
      <HeroSection />
      <OurServices />
      <UniqueProcess />
      <FacilityTypes />
      <StepsSection />
      <PageFooter />
    </main>
  );
}
