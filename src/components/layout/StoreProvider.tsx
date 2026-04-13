"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useCart } from "@/hooks/useCart";
import { useCompare } from "@/hooks/useCompare";
import { useSession } from "@/hooks/useSession";
import { InteractionTracker } from "@/components/tracking/InteractionTracker";

interface StoreContextValue {
  cart: ReturnType<typeof useCart>;
  compare: ReturnType<typeof useCompare>;
  session: ReturnType<typeof useSession>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const cart = useCart();
  const compare = useCompare();
  const session = useSession();

  return (
    <StoreContext.Provider value={{ cart, compare, session }}>
      <InteractionTracker
        sessionId={session.session?.id ?? null}
        taskIndex={session.session?.currentTaskIndex ?? 0}
      >
        {children}
      </InteractionTracker>
    </StoreContext.Provider>
  );
}
