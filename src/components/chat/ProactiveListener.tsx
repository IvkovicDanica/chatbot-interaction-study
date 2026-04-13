"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/components/layout/StoreProvider";
import { useLanguage } from "@/lib/LanguageContext";

interface Props {
  chatIsOpen: boolean;
  onProactiveMessage: (message: string) => void;
}

export function ProactiveListener({ chatIsOpen, onProactiveMessage }: Props) {
  const { session, cart } = useStore();
  const { lang } = useLanguage();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const sessionId = session.session?.id;
    const taskIndex = session.session?.currentTaskIndex ?? 0;

    if (!sessionId) return;

    // Poll every 3 seconds
    intervalRef.current = setInterval(async () => {
      try {
        const params = new URLSearchParams({
          sessionId,
          taskIndex: String(taskIndex),
          chatIsOpen: String(chatIsOpen),
          cartItems: cart.items.join(","),
          lang,
        });

        const res = await fetch(`/api/proactive?${params}`);
        if (!res.ok) return;

        const data = await res.json();
        if (data.message) {
          onProactiveMessage(data.message);
        }
      } catch {
        // Silently ignore polling errors
      }
    }, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [session.session?.id, session.session?.currentTaskIndex, chatIsOpen, cart.items, lang, onProactiveMessage]);

  return null; // This component renders nothing
}
