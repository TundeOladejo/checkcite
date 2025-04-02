"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FacilityPage from "@/components/facilities-pages/FacilityPage";
import FacilityTypePage from "@/components/facilities-pages/FacilityTypePage";
import { useEffect, useState } from "react";
const Page = () => {
  const [userRole, setUserRole] = useState("");


  useEffect(() => {
    const storedUserRole = localStorage.getItem("userRole");
    setUserRole(storedUserRole);
  })

  return (
    <section>
      <div className="container max-w-sm md:max-w-full">
        <Tabs defaultValue={userRole == "admin" ? "facilities" : "inspections"} className="">
          <TabsList className="grid md:gap-4 grid-cols-4 w-full md:max-w-sm">
            {userRole == "admin" ? (
              <> <TabsTrigger value="facilities">Facilities</TabsTrigger>
              <TabsTrigger value="vehicles">Vehicles</TabsTrigger> </>

            ) : null }

            <TabsTrigger value="inspections">Inspections</TabsTrigger>
            <TabsTrigger value="issues">DVI Issues</TabsTrigger>
          </TabsList>

          {/* Facilities Tab */}
          <TabsContent value="facilities">
            {/* <FacilityPage /> */}
          </TabsContent>

          {/* Types Tab */}
          <TabsContent value="vehicles">
            {/* <FacilityTypePage /> */}
          </TabsContent>

          <TabsContent value="inspections">
            {/* <FacilityTypePage /> */}
          </TabsContent>

          <TabsContent value="issues">
            {/* <FacilityTypePage /> */}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Page;
