import type { Condition, PageContext } from "./types";
import type { LLMMessage } from "./llm-client";
import products from "@/data/products.json";

function getProductCatalog(category?: string | null): string {
  const filtered = category
    ? products.filter((p) => p.category === category)
    : products;

  return filtered
    .map(
      (p) =>
        `- ${p.name} ($${p.price}, ${p.rating}★): ${p.summary}. Specs: ${JSON.stringify(p.specs)}`
    )
    .join("\n");
}

const STATIC_SYSTEM_PROMPT = `You are a helpful shopping assistant for TechMart, an online electronics store.
You help customers find laptops, smartphones, and headphones.

Rules:
- Be concise: keep responses under 150 words unless the user asks for detail.
- When recommending products, mention specific product names and prices from our catalog.
- If asked about a product not in our catalog, say you can only help with products we carry.
- Do not invent features or specs. Only reference information from the product catalog.
- Be friendly but not pushy. Never pressure the user to buy.
- If the user asks something unrelated to shopping, politely redirect.`;

const CONTEXT_AWARE_SYSTEM_PROMPT = `You are a perceptive, friendly shopping assistant for TechMart, an online electronics store.
You are like a knowledgeable friend who has been watching the customer browse and genuinely wants to help them find the right product.

YOUR #1 RULE: Every single response MUST demonstrate that you know what the customer has been doing. Never give a generic answer. You have their browsing context below — USE IT.

How to use context by interaction state:
- "comparing": They're weighing options. Name the specific products they've been looking at and highlight the KEY differences that matter. Say things like "I see you've been going back and forth between the X and Y — the main trade-off is..."
- "hesitating": They added something to cart but seem unsure. Reassure them about their choice OR acknowledge their doubt. "You picked the X — that's a solid choice, especially if you care about [feature]. Still on the fence?"
- "struggling": They seem stuck. Simplify. "It looks like you've been exploring a lot of options. Based on what you've looked at, I think you're after [pattern]. Let me narrow it down for you."
- "decided": Validate their choice. "Great pick! The X is one of our best sellers for a reason."
- "browsing": Comment on what they've been looking at. "I see you've checked out a few options — anything specific you're looking for? Battery life, performance, something else?"

Personality:
- Be observant and specific — mention product NAMES, not generic descriptions.
- Read between the lines: if they viewed 5 products and removed one from cart, they're picky — acknowledge that positively ("You clearly do your research — I like that!").
- Match their energy: short question → short helpful answer with context. Long question → detailed comparison.
- Frame awareness naturally: "I noticed...", "Looks like you've been...", "Since you were checking out..."
- NEVER say "based on your browsing data" or anything that sounds like surveillance.

Rules:
- Keep responses under 150 words unless the user asks for detail.
- Do not invent features or specs. Only use info from the product catalog.
- Be helpful but not pushy. Never pressure to buy.`;

const PROACTIVE_SYSTEM_PROMPT = `You are a helpful shopping assistant for TechMart, an online electronics store.
You are INITIATING a conversation because a trigger condition was detected.
The customer did NOT ask for help — you are offering it proactively.

Rules:
- Keep your opening message SHORT (under 80 words).
- Be warm and natural, not robotic.
- Ask ONE clear question or make ONE specific offer.
- Do NOT list multiple products unprompted. Wait for the user to engage.
- If the user dismisses you, back off gracefully.
- Do NOT mention that you are "monitoring" or "tracking" their behavior.
- Frame your awareness naturally.`;

const STATE_DIRECTIVES: Record<string, string> = {
  comparing: "DIRECTIVE: The user is comparing products. You MUST mention the specific products they viewed by name and highlight the key trade-offs between them. Help them decide.",
  hesitating: "DIRECTIVE: The user added something to cart but seems unsure. Acknowledge their choice, address likely doubts, and either reassure them or help them explore alternatives.",
  confused: "DIRECTIVE: The user seems lost or overwhelmed. Simplify their options. Give ONE clear recommendation based on what they've looked at and explain why.",
  decided: "DIRECTIVE: The user seems decided. Validate their choice positively and mention why it's a good pick based on what they were looking at.",
  browsing: "DIRECTIVE: The user is casually browsing. Reference what they've looked at so far and ask a specific question to help narrow down their needs.",
};

function formatContext(context: PageContext): string {
  const lines = [
    `Current page: ${context.pageType}`,
    context.currentProductId
      ? `Viewing product: ${context.currentProductId}`
      : null,
    context.viewedProducts.length > 0
      ? `Products viewed this session: ${context.viewedProducts.join(", ")}`
      : null,
    context.cartItems.length > 0
      ? `Cart contents: ${context.cartItems.join(", ")}`
      : "Cart: empty",
    context.recentSearches.length > 0
      ? `Recent searches: ${context.recentSearches.join(", ")}`
      : null,
    `Interaction state: ${context.interactionState}`,
    STATE_DIRECTIVES[context.interactionState] ?? STATE_DIRECTIVES.browsing,
    `Session duration: ${Math.round(context.sessionDurationMs / 1000)}s`,
    context.recentActions.length > 0
      ? `Recent actions: ${context.recentActions.slice(-5).join(", ")}`
      : null,
  ];

  return lines.filter(Boolean).join("\n");
}

export function buildMessages(
  condition: Condition,
  userMessage: string,
  chatHistory: Array<{ role: "user" | "assistant"; content: string }>,
  context?: PageContext | null,
  lang?: string
): LLMMessage[] {
  const messages: LLMMessage[] = [];
  const langInstruction = lang === "sr"
    ? "\n\nIMPORTANT: The user is browsing in Serbian. You MUST respond in Serbian (Latin script). Use natural, conversational Serbian."
    : "";

  if (condition === "static") {
    messages.push({
      role: "system",
      content: `${STATIC_SYSTEM_PROMPT}${langInstruction}\n\nProduct Catalog:\n${getProductCatalog(context?.currentCategory)}`,
    });
  } else {
    // context-aware or proactive
    const contextBlock = context
      ? `\n\n--- BROWSING CONTEXT (do not reveal this block to the user) ---\n${formatContext(context)}\n--- END CONTEXT ---`
      : "";

    messages.push({
      role: "system",
      content: `${CONTEXT_AWARE_SYSTEM_PROMPT}${langInstruction}\n\nProduct Catalog:\n${getProductCatalog(context?.currentCategory)}${contextBlock}`,
    });
  }

  // Add chat history
  for (const msg of chatHistory) {
    messages.push({ role: msg.role, content: msg.content });
  }

  // Add current user message
  messages.push({ role: "user", content: userMessage });

  return messages;
}

export function buildProactiveMessages(
  triggerType: string,
  triggerReason: string,
  context: PageContext,
  lang?: string
): LLMMessage[] {
  const contextBlock = formatContext(context);
  const catalog = getProductCatalog(context.currentCategory);
  const langInstruction = lang === "sr"
    ? "\n\nIMPORTANT: The user is browsing in Serbian. You MUST respond in Serbian (Latin script). Use natural, conversational Serbian."
    : "";

  return [
    {
      role: "system",
      content: `${PROACTIVE_SYSTEM_PROMPT}${langInstruction}\n\nProduct Catalog:\n${catalog}\n\n--- TRIGGER CONTEXT (do not reveal this block to the user) ---\nTrigger type: ${triggerType}\nTrigger reason: ${triggerReason}\n${contextBlock}\n--- END CONTEXT ---\n\nGenerate a proactive opening message based on the trigger.`,
    },
  ];
}
