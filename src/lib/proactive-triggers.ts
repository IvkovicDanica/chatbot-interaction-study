import type {
  InteractionEvent,
  TriggerResult,
  TriggerManagerConfig,
  ProactiveLogEntry,
} from "./types";
import { detectState } from "./interaction-state";

export const TRIGGER_CONFIG: TriggerManagerConfig = {
  maxTriggersPerSession: 3,
  minTimeBetweenTriggersMs: 30_000, // 30 seconds
  sessionGracePeriodMs: 5_000, // no trigger in first 5s
};

interface TriggerInput {
  events: InteractionEvent[];
  cartItems: string[];
  firedTriggers: ProactiveLogEntry[];
  currentTime: number;
  chatIsOpen: boolean;
}

export function evaluateTriggers(input: TriggerInput): TriggerResult | null {
  const { events, cartItems, firedTriggers, currentTime, chatIsOpen } = input;

  if (events.length === 0) return null;

  // ---- Safety checks ----
  const sessionStart = new Date(events[0].timestamp).getTime();

  // No trigger in first 5 seconds
  if (currentTime - sessionStart < TRIGGER_CONFIG.sessionGracePeriodMs) {
    return null;
  }

  // Max 3 triggers per session
  const actuallyFired = firedTriggers.filter((t) => t.fired);
  if (actuallyFired.length >= TRIGGER_CONFIG.maxTriggersPerSession) {
    return null;
  }

  // 30s cooldown since last fired trigger
  if (actuallyFired.length > 0) {
    const lastFiredTime = new Date(
      actuallyFired[actuallyFired.length - 1].timestamp
    ).getTime();
    if (currentTime - lastFiredTime < TRIGGER_CONFIG.minTimeBetweenTriggersMs) {
      return null;
    }
  }

  // Don't interrupt active chat
  if (chatIsOpen) return null;

  // ---- Detect current state ----
  const state = detectState({ events, cartItems, currentTime });

  // ---- Only trigger on actionable states ----
  // browsing = no trigger (nothing to act on)
  // decided = state is tracked but no proactive message needed
  if (state.state === "browsing" || state.state === "decided") return null;

  // Don't repeat same trigger type
  const firedTypes = new Set(actuallyFired.map((t) => t.triggerType));

  // Map state directly to trigger
  const trigger = stateToTrigger(state.state, events);
  if (!trigger) return null;
  if (firedTypes.has(trigger.triggerType)) return null;

  return trigger;
}

function stateToTrigger(
  state: "comparing" | "hesitating" | "struggling",
  events: InteractionEvent[]
): TriggerResult {
  switch (state) {
    case "hesitating": {
      const lastAddToCart = [...events]
        .reverse()
        .find((e) => e.eventType === "add_to_cart");
      const cartedProduct =
        (lastAddToCart?.eventData as { productId?: string })?.productId ?? "item";
      return {
        triggerType: "T_hesitating",
        message: `Hesitating after adding ${cartedProduct} to cart`,
        priority: 1,
        interactionState: state,
      };
    }

    case "struggling": {
      return {
        triggerType: "T_struggling",
        message: "User appears stuck — offering help",
        priority: 2,
        interactionState: state,
      };
    }

    case "comparing": {
      const recentDetails = events
        .filter((e) => e.eventType === "detail_view")
        .map((e) => (e.eventData as { productId?: string }).productId ?? "");
      const uniqueProducts = [...new Set(recentDetails)];
      const productNames = uniqueProducts.slice(-3).join(", ");
      return {
        triggerType: "T_comparing",
        message: `Comparing products: ${productNames}`,
        priority: 3,
        interactionState: state,
      };
    }
  }
}
