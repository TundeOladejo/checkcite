import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const BreadcrumbComponent = () => {
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter((segment) => segment !== "");
  const lastSegment = pathSegments[pathSegments.length - 1];
  const previousSegment = pathSegments[pathSegments.length - 2];

  return (
    <div className="flex flex-col gap-2 pt-4">
      {/* <h3 className="text-2xl font-bold capitalize">{lastSegment}</h3> */}
      <Breadcrumb>
        <BreadcrumbList>
          {lastSegment && (
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <h3 className="capitalize text-lg text-[#333333]">{lastSegment}</h3>
              </BreadcrumbLink>
            </BreadcrumbItem>
          )}
          {/* <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link className="capitalize" href={pathname}>
                {lastSegment}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem> */}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

export default BreadcrumbComponent;
