"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FacilityPage from "@/components/facilities-pages/FacilityPage";
import FacilityTypePage from "@/components/facilities-pages/FacilityTypePage";
const Page = () => {
  return (
    <section>
      <div className="container max-w-sm md:max-w-full">
        <Tabs defaultValue="facilities" className="">
          <TabsList className="grid md:gap-4 grid-cols-2 w-full md:max-w-sm">
            <TabsTrigger value="facilities">Facilities</TabsTrigger>
            <TabsTrigger value="types">Facility Type</TabsTrigger>
          </TabsList>

          {/* Facilities Tab */}
          <TabsContent value="facilities">
            <FacilityPage />
          </TabsContent>

          {/* Types Tab */}
          <TabsContent value="types">
            <FacilityTypePage />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Page;
