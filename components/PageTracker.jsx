"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { analytics } from "@/lib/firebase";
import { logEvent } from "firebase/analytics";

export default function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    analytics.then((analyticsInstance) => {
      if (analyticsInstance) {
        logEvent(analyticsInstance, "page_view", { page_path: pathname });
      }
    });
  }, [pathname]);

  return null;
}
