import type { InteractionEvent, StateDetectorOutput } from "./types";

interface DetectorInput {
  events: InteractionEvent[];
  cartItems: string[];
  currentTime: number;
}

export function detectState(input: DetectorInput): StateDetectorOutput {
  const { events, cartItems, currentTime } = input;

  const recentEvents = (windowMs: number) =>
    events.filter(
      (e) => currentTime - new Date(e.timestamp).getTime() < windowMs
    );

  // ---- DECIDED (priority 1) ----
  const decidedResult = checkDecided(events, cartItems);
  if (decidedResult) return decidedResult;

  // ---- STRUGGLING (priority 2) ----
  const strugglingResult = checkStruggling(recentEvents, events, currentTime);
  if (strugglingResult) return strugglingResult;

  // ---- HESITATING (priority 3) ----
  const hesitatingResult = checkHesitating(events, cartItems, currentTime);
  if (hesitatingResult) return hesitatingResult;

  // ---- COMPARING (priority 4) ----
  const comparingResult = checkComparing(recentEvents, events);
  if (comparingResult) return comparingResult;

  // ---- BROWSING (default) ----
  return {
    state: "browsing",
    evidence: ["Default state — no specific pattern detected"],
    detectedAt: new Date(currentTime).toISOString(),
  };
}

// User added to cart and stopped shopping
function checkDecided(
  events: InteractionEvent[],
  cartItems: string[]
): StateDetectorOutput | null {
  if (cartItems.length === 0) return null;

  const lastAddToCart = [...events]
    .reverse()
    .find((e) => e.eventType === "add_to_cart");
  if (!lastAddToCart) return null;

  const lastAddTime = new Date(lastAddToCart.timestamp).getTime();
  const eventsAfterCart = events.filter(
    (e) => new Date(e.timestamp).getTime() > lastAddTime
  );

  const browsingAfterCart = eventsAfterCart.filter((e) =>
    ["product_click", "detail_view", "page_view", "search", "filter_change"].includes(
      e.eventType
    )
  );
  const removalsAfterCart = eventsAfterCart.filter(
    (e) => e.eventType === "remove_from_cart"
  );

  if (browsingAfterCart.length === 0 && removalsAfterCart.length === 0) {
    return {
      state: "decided",
      evidence: [
        `Cart has ${cartItems.length} item(s)`,
        "Zero browsing actions after add-to-cart",
        "No removals from cart",
      ],
      detectedAt: new Date().toISOString(),
    };
  }

  return null;
}

// User can't find what they want or is stuck
function checkStruggling(
  recentEvents: (windowMs: number) => InteractionEvent[],
  allEvents: InteractionEvent[],
  currentTime: number
): StateDetectorOutput | null {
  const evidence: string[] = [];

  // Condition A: 2+ FAQ visits in 180s
  const recentFaqVisits = recentEvents(180_000).filter(
    (e) => e.eventType === "faq_visit" || e.page.includes("/help")
  );
  if (recentFaqVisits.length >= 2) {
    evidence.push(`${recentFaqVisits.length} FAQ visits in last 3 min`);
  }

  // Condition B: 2+ different searches in 90s with no product click
  const recent90s = recentEvents(90_000);
  const recentSearches = recent90s.filter((e) => e.eventType === "search");
  const uniqueQueries = new Set(
    recentSearches.map((e) => (e.eventData as { query?: string }).query)
  );
  const productClicksAfterSearch = recent90s.filter(
    (e) => e.eventType === "product_click"
  );
  if (uniqueQueries.size >= 2 && productClicksAfterSearch.length === 0) {
    evidence.push(`${uniqueQueries.size} different searches with no product click`);
  }

  // Condition C: Circular navigation (same product 3+ times)
  const detailViews = allEvents.filter((e) => e.eventType === "detail_view");
  const productVisitCounts = new Map<string, number>();
  for (const ev of detailViews) {
    const pid = (ev.eventData as { productId?: string }).productId ?? ev.page;
    productVisitCounts.set(pid, (productVisitCounts.get(pid) ?? 0) + 1);
  }
  const circularProducts = [...productVisitCounts.entries()].filter(
    ([, count]) => count >= 3
  );
  if (circularProducts.length > 0) {
    evidence.push(
      `Circular navigation: ${circularProducts.map(([p, c]) => `${p} visited ${c}x`).join(", ")}`
    );
  }

  // Condition D: 1 FAQ + 2 different searches
  if (recentFaqVisits.length >= 1 && uniqueQueries.size >= 2) {
    evidence.push(`FAQ visit combined with ${uniqueQueries.size} different searches`);
  }

  // Condition E: Inactive for 20+ seconds (not interacting at all)
  if (allEvents.length > 0) {
    const lastEventTime = Math.max(
      ...allEvents.map((e) => new Date(e.timestamp).getTime())
    );
    const idleTime = currentTime - lastEventTime;
    if (idleTime >= 60_000) {
      evidence.push(`Inactive for ${Math.round(idleTime / 1000)}s`);
    }
  }

  // Condition F: 2+ filter changes in 60s with no product click
  const recent60s = recentEvents(60_000);
  const filterChanges = recent60s.filter(
    (e) => e.eventType === "filter_change"
  );
  const clicksAfterFilter = recent60s.filter(
    (e) => e.eventType === "product_click"
  );
  if (filterChanges.length >= 2 && clicksAfterFilter.length === 0) {
    evidence.push(`${filterChanges.length} filter changes with no product click`);
  }

  if (evidence.length > 0) {
    return {
      state: "struggling",
      evidence,
      detectedAt: new Date().toISOString(),
    };
  }

  return null;
}

// User added to cart but keeps browsing — second-guessing
function checkHesitating(
  allEvents: InteractionEvent[],
  cartItems: string[],
  currentTime: number
): StateDetectorOutput | null {
  if (cartItems.length === 0) return null;

  const lastAddToCart = [...allEvents]
    .reverse()
    .find((e) => e.eventType === "add_to_cart");
  if (!lastAddToCart) return null;

  const lastAddTime = new Date(lastAddToCart.timestamp).getTime();
  const timeSinceAdd = currentTime - lastAddTime;

  // Must be 20+ seconds since add-to-cart
  if (timeSinceAdd < 20_000) return null;

  const eventsAfterCart = allEvents.filter(
    (e) => new Date(e.timestamp).getTime() > lastAddTime
  );
  const browsingActions = eventsAfterCart.filter((e) =>
    ["product_click", "detail_view", "page_view", "filter_change", "search"].includes(
      e.eventType
    )
  );

  // Must have 2+ browsing actions after adding to cart
  if (browsingActions.length < 2) return null;

  const evidence = [
    `Added to cart ${Math.round(timeSinceAdd / 1000)}s ago`,
    `${browsingActions.length} browsing actions since add-to-cart`,
  ];

  // Check if they viewed a competing product
  const viewedAfterCart = eventsAfterCart
    .filter((e) => e.eventType === "detail_view")
    .map((e) => (e.eventData as { productId?: string }).productId);
  const cartedProduct = (lastAddToCart.eventData as { productId?: string })
    .productId;
  const viewedCompetitor = viewedAfterCart.some((p) => p !== cartedProduct);

  if (viewedCompetitor) {
    evidence.push("Viewed competing products after adding to cart");
  }

  return {
    state: "hesitating",
    evidence,
    detectedAt: new Date().toISOString(),
  };
}

// User is actively evaluating multiple products
function checkComparing(
  recentEvents: (windowMs: number) => InteractionEvent[],
  allEvents: InteractionEvent[]
): StateDetectorOutput | null {
  const evidence: string[] = [];

  // Condition A: 3+ unique products viewed in 120s
  const recentDetailViews = recentEvents(120_000).filter(
    (e) => e.eventType === "detail_view"
  );
  const uniqueProducts = new Set(
    recentDetailViews.map(
      (e) => (e.eventData as { productId?: string }).productId
    )
  );

  if (uniqueProducts.size >= 3) {
    evidence.push(`${uniqueProducts.size} unique products viewed in last 2 min`);
  }

  // Condition B: Used comparison page
  const comparisonClicks = allEvents.filter(
    (e) => e.eventType === "comparison_click"
  );
  if (comparisonClicks.length > 0) {
    evidence.push("Used product comparison feature");
  }

  // Condition C: Ping-pong between 2 products (A → B → A)
  const detailViews = recentEvents(180_000)
    .filter((e) => e.eventType === "detail_view")
    .map((e) => (e.eventData as { productId?: string }).productId);

  if (detailViews.length >= 3) {
    for (let i = 0; i < detailViews.length - 2; i++) {
      if (
        detailViews[i] === detailViews[i + 2] &&
        detailViews[i] !== detailViews[i + 1]
      ) {
        evidence.push(
          `Ping-pong between ${detailViews[i]} and ${detailViews[i + 1]}`
        );
        break;
      }
    }
  }

  if (evidence.length > 0) {
    return {
      state: "comparing",
      evidence,
      detectedAt: new Date().toISOString(),
    };
  }

  return null;
}
