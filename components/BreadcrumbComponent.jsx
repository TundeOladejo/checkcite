import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const BreadcrumbComponent = () => {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <BreadcrumbElement />
    </Suspense>
  );
};

const BreadcrumbElement = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pathSegments = pathname.split("/").filter((segment) => segment !== "");
  // const lastSegment = pathSegments[pathSegments.length - 1];
  const lastSegment = pathname === "/inspections/create-inspection" && searchParams.get("id")
  ? "Update-Inspection"
  : pathSegments[pathSegments.length - 1];
  const previousSegment = pathSegments[pathSegments.length - 2];

  // Check if the current path is nested (has more than one segment)
  const isNestedPath = pathSegments.length > 1;

  return (
    <div className="flex flex-col gap-2">
      <Breadcrumb>
        <BreadcrumbList>
          {isNestedPath && previousSegment && (
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/${previousSegment}`} className="capitalize text-md text-[#4E5D6C]">
                  {previousSegment}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          )}
          {/* Conditionally render the separator only if previousSegment is not empty */}
          {previousSegment && <BreadcrumbSeparator />}
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link className="capitalize text-md text-[#333333]" href={pathname}>
                {lastSegment}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

export default BreadcrumbComponent;
