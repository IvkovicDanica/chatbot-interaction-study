"use client";

import { useState, useEffect, useCallback } from "react";
import type { Session, SessionTask } from "@/lib/types";

const SESSION_KEY = "techmart_session_id";

interface SessionData {
  session: Session;
  tasks: SessionTask[];
}

export function useSession() {
  const [data, setData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionId = sessionStorage.getItem(SESSION_KEY);
    if (sessionId) {
      fetch(`/api/session?id=${sessionId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setData(d);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const createSession = useCallback(async (participantId: string) => {
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId }),
    });
    if (!res.ok) throw new Error("Failed to create session");
    const d = await res.json();
    sessionStorage.setItem(SESSION_KEY, d.session.id);
    setData(d);
    return d;
  }, []);

  const updateTaskIndex = useCallback((newIndex: number) => {
    setData((prev) =>
      prev
        ? { ...prev, session: { ...prev.session, currentTaskIndex: newIndex } }
        : prev
    );
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setData(null);
  }, []);

  return {
    session: data?.session ?? null,
    tasks: data?.tasks ?? [],
    loading,
    createSession,
    clearSession,
    updateTaskIndex,
  };
}
