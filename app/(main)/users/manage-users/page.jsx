"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RolesPage from "@/components/manage-users/RolesPage";
import PermissionsPage from "@/components/manage-users/PermissionsPage";
import InvitationsPage from "@/components/manage-users/InvitationsPage";

const Page = () => {
  return (
    <section>
      <div className="container max-w-sm md:max-w-full">
        <Tabs defaultValue="roles" className="">
          <TabsList className="grid md:gap-4 grid-cols-3 w-full md:max-w-sm">
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="invitations">Invitations</TabsTrigger>
          </TabsList>

          {/* Roles Tab */}
          <TabsContent value="roles">
            <RolesPage />
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions">
            <PermissionsPage />
          </TabsContent>

          {/* Invitations Tab */}
          <TabsContent value="invitations">
            <InvitationsPage />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Page;
