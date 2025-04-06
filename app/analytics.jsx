'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { analytics } from '@/lib/firebase';
import { logEvent } from 'firebase/analytics';

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const trackPageView = async () => {
      if (typeof window === 'undefined') return;

      try {
        const currentAnalytics = await analytics; // Wait for the Promise to resolve
        if (currentAnalytics) {
          const url = `${pathname}?${searchParams.toString()}`;
          logEvent(currentAnalytics, 'page_view', {
            page_path: url,
            page_location: window.location.href,
            page_title: document.title,
          });
        }
      } catch (error) {
        console.error('Analytics error:', error);
      }
    };

    trackPageView();
  }, [pathname, searchParams]);

  return null;
}
