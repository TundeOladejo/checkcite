"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TypePage from "@/components/dvi-pages/TypePage";
import VehiclesPage from "@/components/dvi-pages/VehiclesPage";
import { useEffect, useState } from "react";
import CategoriesPage from "@/components/dvi-pages/CategoriesPage";
const Page = () => {
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const storedUserRole = localStorage.getItem("userRole");
    setUserRole(storedUserRole);
  });

  return (
    <section>
      <div className="container max-w-sm md:max-w-full">
        <Tabs
          defaultValue={userRole === "admin" ? "vehicles" : "types"}
          className=""
        >
          <TabsList className="grid md:gap-4 grid-cols-5 w-full md:max-w-md">
            {userRole === "admin" ? (
              <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            ) : null}
            <TabsTrigger value="types">Types</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="inspections">Inspections</TabsTrigger>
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
            {/* <FacilityTypePage /> */}
          </TabsContent>



          <TabsContent value="issues">{/* <FacilityTypePage /> */}</TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Page;
