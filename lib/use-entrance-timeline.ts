'use client';

import { useEffect, useRef, type RefObject } from 'react';

/**
 * Lightweight initial entrance hook that preserves SSR opacity: 1 for instant LCP
 * and avoids main-thread forced reflows or GSAP CSSPlugin probes on hydration.
 */
export function useEntranceTimeline(appRef: RefObject<HTMLElement | null>) {
  const isDoneRef = useRef(false);

  useEffect(() => {
    if (isDoneRef.current || !appRef.current) return;
    isDoneRef.current = true;
  }, [appRef]);
}
