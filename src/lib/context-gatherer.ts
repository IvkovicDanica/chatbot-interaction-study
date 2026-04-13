import { getEvents, insertInteractionState } from "./db";
import { detectState } from "./interaction-state";
import type { PageContext, InteractionEvent, TaskCategory } from "./types";
import products from "@/data/products.json";

const productNameMap = new Map(products.map((p) => [p.id, p.name]));

export function gatherContext(
  sessionId: string,
  taskIndex: number,
  cartItems: string[],
  clientContext?: {
    pageType?: string;
    currentProductId?: string | null;
    currentCategory?: string | null;
  }
): PageContext {
  const events = getEvents(sessionId, taskIndex);
  const now = Date.now();

  // Detect interaction state
  const stateResult = detectState({
    events,
    cartItems,
    currentTime: now,
  });

  // Log detected state to database
  try {
    insertInteractionState(
      sessionId,
      taskIndex,
      stateResult.state,
      stateResult.evidence
    );
  } catch {
    // Don't let logging failures break the context gathering
  }

  // Extract viewed products (ordered by recency, deduplicated)
  const viewedProducts = extractViewedProducts(events);

  // Extract recent searches
  const recentSearches = extractRecentSearches(events);

  // Extract recent actions (human-readable)
  const recentActions = extractRecentActions(events);

  // Calculate session duration
  const sessionDurationMs =
    events.length > 0
      ? now - new Date(events[0].timestamp).getTime()
      : 0;

  return {
    pageType: clientContext?.pageType ?? "unknown",
    currentProductId: clientContext?.currentProductId ?? null,
    currentCategory: (clientContext?.currentCategory as TaskCategory) ?? null,
    viewedProducts,
    cartItems: cartItems.map(resolveProductName),
    recentSearches,
    activeFilters: {},
    interactionState: stateResult.state,
    sessionDurationMs,
    recentActions,
  };
}

function resolveProductName(id: string): string {
  return productNameMap.get(id) ?? id;
}

function extractViewedProducts(events: InteractionEvent[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  // Reverse to get most recent first
  for (const evt of [...events].reverse()) {
    if (evt.eventType === "detail_view" || evt.eventType === "product_click") {
      const pid = (evt.eventData as { productId?: string }).productId;
      if (pid && !seen.has(pid)) {
        seen.add(pid);
        ordered.push(resolveProductName(pid));
      }
    }
  }

  return ordered; // most recent first
}

function extractRecentSearches(events: InteractionEvent[]): string[] {
  const searches: string[] = [];
  const seen = new Set<string>();

  for (const evt of [...events].reverse()) {
    if (evt.eventType === "search") {
      const query = (evt.eventData as { query?: string }).query;
      if (query && !seen.has(query)) {
        seen.add(query);
        searches.push(query);
      }
    }
    if (searches.length >= 5) break;
  }

  return searches;
}

function extractRecentActions(events: InteractionEvent[]): string[] {
  const pid = (e: InteractionEvent) =>
    resolveProductName((e.eventData as { productId?: string }).productId ?? "product");

  const actionLabels: Record<string, (e: InteractionEvent) => string> = {
    page_view: (e) => `visited ${e.page}`,
    product_click: (e) => `clicked ${pid(e)}`,
    detail_view: (e) => `viewed ${pid(e)}`,
    add_to_cart: (e) => `added ${pid(e)} to cart`,
    remove_from_cart: (e) => `removed ${pid(e)} from cart`,
    search: (e) =>
      `searched "${(e.eventData as { query?: string }).query ?? ""}"`,
    filter_change: (e) =>
      `changed filter ${(e.eventData as { filterName?: string }).filterName ?? ""}`,
    sort_change: (e) =>
      `sorted by ${(e.eventData as { sortBy?: string }).sortBy ?? ""}`,
    comparison_click: () => "used compare feature",
    faq_visit: () => "visited FAQ/help",
    chat_open: () => "opened chat",
  };

  return events
    .slice(-10)
    .map((e) => {
      const formatter = actionLabels[e.eventType];
      return formatter ? formatter(e) : null;
    })
    .filter((a): a is string => a !== null)
    .slice(-5);
}
