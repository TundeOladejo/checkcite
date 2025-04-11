"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TypePage from "@/components/dvi-pages/TypePage";
import VehiclesPage from "@/components/dvi-pages/VehiclesPage";
import { useEffect, useState } from "react";
import CategoriesPage from "@/components/dvi-pages/CategoriesPage";
import InspectionPage from "@/components/dvi-pages/InspectionPage";
import IssuesPage from "@/components/dvi-pages/IssuesPage";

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
