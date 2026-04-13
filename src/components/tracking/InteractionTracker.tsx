"use client";

import {
  createContext,
  useContext,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { EventType } from "@/lib/types";

interface TrackerContextValue {
  trackEvent: (
    eventType: EventType,
    eventData?: Record<string, unknown>
  ) => void;
  sessionId: string | null;
  taskIndex: number;
}

const TrackerContext = createContext<TrackerContextValue>({
  trackEvent: () => {},
  sessionId: null,
  taskIndex: 0,
});

export function useTracker() {
  return useContext(TrackerContext);
}

interface Props {
  children: ReactNode;
  sessionId: string | null;
  taskIndex: number;
}

export function InteractionTracker({ children, sessionId, taskIndex }: Props) {
  const pathname = usePathname();
  const eventBuffer = useRef<
    Array<{
      sessionId: string;
      taskIndex: number;
      eventType: string;
      eventData: Record<string, unknown>;
      page: string;
      timestamp: string;
    }>
  >([]);
  const lastPathname = useRef(pathname);
  const pageEnteredAt = useRef(Date.now());

  const flush = useCallback(() => {
    if (eventBuffer.current.length === 0 || !sessionId) return;
    const events = [...eventBuffer.current];
    eventBuffer.current = [];

    // Use sendBeacon for reliability, fall back to fetch
    const body = JSON.stringify({ events });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  }, [sessionId]);

  const trackEvent = useCallback(
    (eventType: EventType, eventData: Record<string, unknown> = {}) => {
      if (!sessionId) return;
      eventBuffer.current.push({
        sessionId,
        taskIndex,
        eventType,
        eventData,
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
      });
    },
    [sessionId, taskIndex]
  );

  // Flush every 2 seconds
  useEffect(() => {
    const interval = setInterval(flush, 2000);
    return () => clearInterval(interval);
  }, [flush]);

  // Track page views and dwell time on navigation
  useEffect(() => {
    if (pathname !== lastPathname.current) {
      const dwellMs = Date.now() - pageEnteredAt.current;
      trackEvent("page_view", {
        previousPage: lastPathname.current,
        dwellTimeMs: dwellMs,
      });
      lastPathname.current = pathname;
      pageEnteredAt.current = Date.now();
    }
  }, [pathname, trackEvent]);

  // Initial page view
  useEffect(() => {
    trackEvent("page_view", {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Flush on unload
  useEffect(() => {
    const handleUnload = () => flush();
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [flush]);

  return (
    <TrackerContext.Provider value={{ trackEvent, sessionId, taskIndex }}>
      {children}
    </TrackerContext.Provider>
  );
}
