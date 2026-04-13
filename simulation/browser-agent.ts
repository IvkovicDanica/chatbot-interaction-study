// Browser agent: controls Playwright via LLM decisions.
// The LLM sees the page content at each step, reasons about what to do,
// and the agent executes the chosen action on the real site.

import { Page } from "playwright";
import OpenAI from "openai";

let _openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!_openai) _openai = new OpenAI();
  return _openai;
}

export interface BrowserAction {
  action: string;
  target?: string;
  value?: string;
  reasoning: string;
  waitMs: number;
}

// Extract readable page content for the LLM
async function getPageContext(page: Page): Promise<string> {
  const url = page.url();
  const title = await page.title();

  // Get visible text content, structured
  const content = await page.evaluate(() => {
    const result: string[] = [];

    // Current page heading
    const h1 = document.querySelector("h1");
    if (h1) result.push(`Page heading: ${h1.textContent?.trim()}`);

    // Product cards on category/home pages
    const cards = document.querySelectorAll("[data-product-id]");
    if (cards.length > 0) {
      result.push(`\nProducts visible (${cards.length}):`);
      cards.forEach((card) => {
        const name = card.querySelector("h3, h2")?.textContent?.trim();
        const price = card.querySelector("[data-price]")?.textContent?.trim()
          || card.textContent?.match(/\$[\d,.]+/)?.[0];
        const rating = card.querySelector("[data-rating]")?.textContent?.trim();
        const id = card.getAttribute("data-product-id");
        result.push(`  - ${name || "Unknown"} | ${price || "?"} | Rating: ${rating || "?"} | ID: ${id}`);
      });
    }

    // Product detail page info
    const detailName = document.querySelector("[data-detail-name]")?.textContent?.trim();
    if (detailName) {
      result.push(`\nProduct detail: ${detailName}`);
      const price = document.querySelector("[data-detail-price]")?.textContent?.trim();
      if (price) result.push(`Price: ${price}`);
      const desc = document.querySelector("[data-detail-description]")?.textContent?.trim();
      if (desc) result.push(`Description: ${desc.slice(0, 500)}`);

      // Specs
      const specs = document.querySelectorAll("[data-spec]");
      if (specs.length > 0) {
        result.push("Specs:");
        specs.forEach((s) => {
          result.push(`  ${s.getAttribute("data-spec-label")}: ${s.textContent?.trim()}`);
        });
      }

      // Pros and cons
      const pros = document.querySelectorAll("[data-pro]");
      if (pros.length > 0) {
        result.push("Pros:");
        pros.forEach((p) => result.push(`  + ${p.textContent?.trim()}`));
      }
      const cons = document.querySelectorAll("[data-con]");
      if (cons.length > 0) {
        result.push("Cons:");
        cons.forEach((c) => result.push(`  - ${c.textContent?.trim()}`));
      }
    }

    // Compare page
    const compareItems = document.querySelectorAll("[data-compare-item]");
    if (compareItems.length > 0) {
      result.push(`\nComparing ${compareItems.length} products:`);
      compareItems.forEach((item) => {
        const name = item.querySelector("a")?.textContent?.trim()
          || item.querySelector("h3")?.textContent?.trim()
          || item.getAttribute("data-compare-item");
        const price = item.querySelector("p")?.textContent?.trim();
        result.push(`  - ${name} | ${price || "?"} | ID: ${item.getAttribute("data-compare-item")}`);
      });
    }

    // Cart
    const cartItems = document.querySelectorAll("[data-cart-item]");
    if (cartItems.length > 0) {
      result.push(`\nCart (${cartItems.length} items):`);
      cartItems.forEach((item) => {
        result.push(`  - ${item.querySelector("h3, [data-cart-name]")?.textContent?.trim()}`);
      });
    }

    // Search input
    const searchInput = document.querySelector("input[type='search'], input[placeholder*='earch']") as HTMLInputElement;
    if (searchInput) {
      result.push(`\nSearch box available (current value: "${searchInput.value}")`);
    }

    // Chatbot
    const chatOpen = document.querySelector("[data-chat-panel]");
    if (chatOpen) {
      result.push("\nChat panel is OPEN");
      const messages = document.querySelectorAll("[data-chat-message]");
      if (messages.length > 0) {
        result.push("Recent chat messages:");
        const recent = Array.from(messages).slice(-4);
        recent.forEach((m) => {
          const role = m.getAttribute("data-chat-role");
          result.push(`  ${role}: ${m.textContent?.trim().slice(0, 200)}`);
        });
      }
    } else {
      const chatBubble = document.querySelector("[data-chat-button]");
      if (chatBubble) {
        const badge = chatBubble.querySelector("[data-badge]");
        if (badge) {
          result.push(`\nChat bubble visible (${badge.textContent?.trim()} new message)`);
        } else {
          result.push("\nChat bubble visible in bottom-right corner");
        }
      }
    }

    // Navigation links
    const navLinks = document.querySelectorAll("nav a, header a");
    if (navLinks.length > 0) {
      result.push("\nNavigation links:");
      navLinks.forEach((a) => {
        const text = a.textContent?.trim();
        const href = a.getAttribute("href");
        if (text && href) result.push(`  [${text}](${href})`);
      });
    }

    // Buttons
    const buttons = document.querySelectorAll("button:not([disabled])");
    const buttonTexts: string[] = [];
    buttons.forEach((b) => {
      const text = b.textContent?.trim();
      if (text && text.length < 50) buttonTexts.push(text);
    });
    if (buttonTexts.length > 0) {
      result.push(`\nAvailable buttons: ${buttonTexts.join(", ")}`);
    }

    return result.join("\n");
  });

  return `URL: ${url}\nTitle: ${title}\n\n${content}`;
}

// Ask the LLM what to do next
async function decideNextAction(
  systemPrompt: string,
  pageContext: string,
  actionHistory: string[],
  stepNumber: number,
  maxSteps: number
): Promise<BrowserAction> {
  const historyStr =
    actionHistory.length > 0
      ? `\nYour recent actions:\n${actionHistory.slice(-8).join("\n")}`
      : "\nYou just arrived on the site.";

  // Detect scroll loops and warn the LLM
  const recentActions = actionHistory.slice(-3);
  const scrollLoopWarning = recentActions.every((a) => a.includes("scroll_down"))
    ? "\n\nWARNING: You have scrolled 3 times in a row. STOP scrolling. Instead, click on a product, use the search, open the chat, add something to cart, or navigate to another page. Pick a DIFFERENT action."
    : "";

  const stepsLeft = maxSteps - stepNumber;
  const urgency =
    stepsLeft <= 5
      ? "\n\nIMPORTANT: You are running low on time. Pick your best option NOW, add it to cart, go to the cart page, and click Purchase."
      : stepsLeft <= 10
        ? "\n\nNote: You should start narrowing down. Soon you'll need to add your choice to cart and purchase it."
        : "";

  // Retry up to 2 times on timeout
  let response;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      response = await getOpenAI().chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Step ${stepNumber}/${maxSteps}. Here is what you see on the page:\n\n${pageContext}${historyStr}${urgency}${scrollLoopWarning}\n\nWhat do you do next? Think briefly about your reasoning, then choose ONE action.\n\nIMPORTANT RULES:\n- Prefer clicking products, searching, adding to cart/compare, or using the chatbot over scrolling. Only scroll if you genuinely need to see more content.\n- If the chat panel is OPEN and there are messages you haven't responded to, you MUST either send_chat_message to respond OR close_chat. Do NOT leave the chat panel open and do other actions.\n- To finish a task: add_to_cart → view_cart (click "Cart" link) → click_button "Purchase". You must go through this flow.\n\nFor click_product, use the product ID (e.g., "laptop-001"). For click_link, use the href (e.g., "/category/laptops"). For search, put the query in "value".\n\nRespond in this exact JSON format:\n{\n  "reasoning": "brief thought about why you're doing this (1-2 sentences)",\n  "action": "one of: click_product, click_link, search, add_to_cart, remove_from_cart, add_to_compare, open_chat, send_chat_message, close_chat, go_back, scroll_down, change_sort, change_filter, view_cart, view_compare, click_button",\n  "target": "product ID (like laptop-001), link href, button text, or element identifier",\n  "value": "search query or chat message text (if applicable)",\n  "waitMs": number between 2000 and 15000 representing how long you'd naturally pause before this action\n}`,
          },
        ],
        temperature: 0.9,
        max_tokens: 300,
        response_format: { type: "json_object" },
      });
      break;
    } catch (err) {
      if (attempt < 2) {
        console.log(`    LLM request failed (attempt ${attempt + 1}), retrying...`);
        continue;
      }
      console.log(`    LLM request failed after 3 attempts: ${(err as Error).message}`);
    }
  }

  if (!response) {
    return {
      action: "scroll_down",
      reasoning: "LLM unavailable, scrolling to continue",
      waitMs: 3000,
    };
  }

  const content = response.choices[0]?.message?.content;
  if (!content) {
    return {
      action: "scroll_down",
      reasoning: "No response, scrolling to see more",
      waitMs: 3000,
    };
  }

  try {
    return JSON.parse(content) as BrowserAction;
  } catch {
    return {
      action: "scroll_down",
      reasoning: "Failed to parse response, scrolling",
      waitMs: 3000,
    };
  }
}

// Execute an action on the page
async function executeAction(page: Page, action: BrowserAction): Promise<string> {
  try {
    switch (action.action) {
      case "click_product": {
        // Click the link inside the product card to navigate to detail page
        const cardLink = await page.$(`[data-product-id="${action.target}"] a`);
        if (cardLink) {
          await cardLink.click();
          await page.waitForLoadState("networkidle").catch(() => {});
          return `Clicked on product ${action.target}`;
        }
        // Try the product link by href
        const hrefLink = await page.$(`a[href="/product/${action.target}"]`);
        if (hrefLink) {
          await hrefLink.click();
          await page.waitForLoadState("networkidle").catch(() => {});
          return `Clicked on product ${action.target}`;
        }
        // Try clicking by product name text
        const link = await page.$(`a:has-text("${action.target}")`);
        if (link) {
          await link.click();
          await page.waitForLoadState("networkidle").catch(() => {});
          return `Clicked on "${action.target}"`;
        }
        // Fallback: navigate directly to the product page
        if (action.target && /^[a-z]+-\d+$/.test(action.target)) {
          const baseUrl = page.url().split("/").slice(0, 3).join("/");
          await page.goto(`${baseUrl}/product/${action.target}`);
          await page.waitForLoadState("networkidle").catch(() => {});
          return `Navigated directly to product ${action.target}`;
        }
        return `Could not find product ${action.target}`;
      }

      case "click_link": {
        const link = await page.$(`a[href="${action.target}"]`);
        if (link) {
          await link.click();
          await page.waitForLoadState("networkidle").catch(() => {});
          return `Navigated to ${action.target}`;
        }
        // Try by text
        const textLink = await page.$(`a:has-text("${action.target}")`);
        if (textLink) {
          await textLink.click();
          await page.waitForLoadState("networkidle").catch(() => {});
          return `Clicked link "${action.target}"`;
        }
        return `Could not find link ${action.target}`;
      }

      case "click_button": {
        const btn = await page.$(`button:has-text("${action.target}")`);
        if (btn) {
          await btn.click();
          await page.waitForTimeout(1000);
          return `Clicked button "${action.target}"`;
        }
        return `Could not find button "${action.target}"`;
      }

      case "search": {
        const searchInput = await page.$(
          "input[type='search'], input[placeholder*='earch'], input[placeholder*='Search']"
        );
        if (searchInput) {
          await searchInput.click();
          await searchInput.fill("");
          await searchInput.fill(action.value || "");
          await searchInput.press("Enter");
          await page.waitForTimeout(1000);
          return `Searched for "${action.value}"`;
        }
        return "Could not find search input";
      }

      case "add_to_cart": {
        // Try within specific product card first
        if (action.target) {
          const cardBtn = await page.$(`[data-product-id="${action.target}"] button:has-text("Add to Cart")`);
          if (cardBtn) {
            await cardBtn.click();
            await page.waitForTimeout(500);
            return `Added ${action.target} to cart`;
          }
        }
        // On detail page
        const cartBtn = await page.$(`button:has-text("Add to Cart")`);
        if (cartBtn) {
          await cartBtn.click();
          await page.waitForTimeout(500);
          return `Added current product to cart`;
        }
        // Fallback: navigate to product page first, then add to cart
        if (action.target && /^[a-z]+-\d+$/.test(action.target)) {
          const baseUrl = page.url().split("/").slice(0, 3).join("/");
          await page.goto(`${baseUrl}/product/${action.target}`);
          await page.waitForLoadState("networkidle").catch(() => {});
          const detailCartBtn = await page.$(`button:has-text("Add to Cart")`);
          if (detailCartBtn) {
            await detailCartBtn.click();
            await page.waitForTimeout(500);
            return `Navigated to ${action.target} and added to cart`;
          }
        }
        return "Could not find Add to Cart button";
      }

      case "remove_from_cart": {
        const removeBtn = await page.$(`button:has-text("Remove")`);
        if (removeBtn) {
          await removeBtn.click();
          await page.waitForTimeout(500);
          return `Removed item from cart`;
        }
        return "Could not find Remove button";
      }

      case "add_to_compare": {
        // Try finding Compare button within a specific product card
        if (action.target) {
          const cardBtn = await page.$(`[data-product-id="${action.target}"] button:has-text("Compare")`);
          if (cardBtn) {
            await cardBtn.click();
            await page.waitForTimeout(500);
            return `Added ${action.target} to comparison`;
          }
        }
        // On detail page, find the Add to Compare button
        const compareBtn = await page.$(`button:has-text("Add to Compare"), button:has-text("Compare")`);
        if (compareBtn) {
          await compareBtn.click();
          await page.waitForTimeout(500);
          return `Added product to comparison`;
        }
        return "Could not find Compare button";
      }

      case "open_chat": {
        const chatBtn = await page.$("[data-chat-button]");
        if (chatBtn) {
          await chatBtn.click();
          await page.waitForTimeout(500);
          return "Opened chat";
        }
        return "Could not find chat button";
      }

      case "send_chat_message": {
        const chatInput = await page.$(
          "[data-chat-input], textarea[placeholder*='message'], input[placeholder*='message']"
        );
        if (chatInput) {
          await chatInput.fill(action.value || "Hello");
          const sendBtn = await page.$("[data-chat-send], button:has-text('Send')");
          if (sendBtn) {
            await sendBtn.click();
            // Wait for response to stream in
            await page.waitForTimeout(5000);
            return `Sent chat message: "${action.value}"`;
          }
        }
        return "Could not send chat message";
      }

      case "close_chat": {
        const closeBtn = await page.$("[data-chat-close]");
        if (closeBtn) {
          await closeBtn.click();
          await page.waitForTimeout(500);
          return "Closed chat";
        }
        return "Could not find chat close button";
      }

      case "go_back": {
        await page.goBack();
        await page.waitForLoadState("networkidle").catch(() => {});
        return "Went back to previous page";
      }

      case "scroll_down": {
        await page.evaluate(() => window.scrollBy(0, 400));
        await page.waitForTimeout(500);
        return "Scrolled down";
      }

      case "change_sort": {
        const sortSelect = await page.$("select[data-sort], select");
        if (sortSelect) {
          await sortSelect.selectOption({ label: action.value || "" });
          await page.waitForTimeout(1000);
          return `Changed sort to "${action.value}"`;
        }
        return "Could not find sort dropdown";
      }

      case "change_filter": {
        // Try clicking filter option by text
        const filterEl = await page.$(`label:has-text("${action.value}")`);
        if (filterEl) {
          await filterEl.click();
          await page.waitForTimeout(1000);
          return `Applied filter "${action.value}"`;
        }
        // Try slider/range input
        const slider = await page.$("input[type='range']");
        if (slider) {
          await slider.fill(action.value || "500");
          await page.waitForTimeout(1000);
          return `Changed price filter to ${action.value}`;
        }
        return "Could not find filter control";
      }

      case "view_cart": {
        await page.goto(page.url().split("/").slice(0, 3).join("/") + "/cart");
        await page.waitForLoadState("networkidle").catch(() => {});
        return "Navigated to cart";
      }

      case "view_compare": {
        await page.goto(page.url().split("/").slice(0, 3).join("/") + "/compare");
        await page.waitForLoadState("networkidle").catch(() => {});
        return "Navigated to compare page";
      }

      case "select_product_final": {
        // Click the "I've Made My Choice" button
        const choiceBtn = await page.$(`button:has-text("I've Made My Choice")`);
        if (choiceBtn) {
          await choiceBtn.click();
          await page.waitForTimeout(2000);
          return "Clicked 'I've Made My Choice' — ready to select final product";
        }
        return "Could not find the choice button";
      }

      default:
        return `Unknown action: ${action.action}`;
    }
  } catch (err) {
    return `Action failed: ${(err as Error).message}`;
  }
}

export interface SimulationResult {
  personaId: string;
  sessionId: string;
  taskCategory: string;
  condition: string;
  steps: Array<{
    step: number;
    action: string;
    target?: string;
    value?: string;
    reasoning: string;
    result: string;
    timestamp: number;
  }>;
  totalDurationMs: number;
}

// Run a single browsing session for one task
export async function runBrowsingSession(
  page: Page,
  systemPrompt: string,
  baseUrl: string,
  categorySlug: string,
  maxSteps: number = 40
): Promise<SimulationResult["steps"]> {
  const steps: SimulationResult["steps"] = [];
  const actionHistory: string[] = [];

  // Start at the category page
  await page.goto(`${baseUrl}/category/${categorySlug}`);
  await page.waitForLoadState("networkidle").catch(() => {});
  console.log(`    Navigated to: ${page.url()}`);

  // Wait for products to appear (ExperimentFlow needs a moment to switch to browsing phase)
  try {
    await page.waitForSelector("[data-product-id]", { timeout: 10000 });
    // Check if chatbot is visible
    const chatBtn = await page.$("[data-chat-button]");
    console.log(`    Chat button visible: ${!!chatBtn}`);
  } catch {
    // If products don't appear, the experiment flow may be blocking — wait and retry
    console.log("    Waiting for experiment flow to switch to browsing mode...");
    await page.waitForTimeout(3000);
    await page.reload();
    await page.waitForLoadState("networkidle").catch(() => {});
    try {
      await page.waitForSelector("[data-product-id]", { timeout: 10000 });
    } catch {
      console.log("    WARNING: Products still not visible. Proceeding anyway.");
    }
  }
  await page.waitForTimeout(1000);

  for (let i = 0; i < maxSteps; i++) {
    // Get what's on the page
    const pageContext = await getPageContext(page);

    // Ask LLM what to do
    const action = await decideNextAction(systemPrompt, pageContext, actionHistory, i + 1, maxSteps);

    // Wait the natural delay
    await page.waitForTimeout(Math.min(action.waitMs || 3000, 15000));

    // Execute
    const result = await executeAction(page, action);

    const step = {
      step: i + 1,
      action: action.action,
      target: action.target,
      value: action.value,
      reasoning: action.reasoning,
      result,
      timestamp: Date.now(),
    };
    steps.push(step);
    actionHistory.push(`Step ${i + 1}: ${action.action} ${action.target || ""} → ${result}`);

    console.log(`  [Step ${i + 1}/${maxSteps}] ${action.action} ${action.target || ""} — ${action.reasoning}`);

    // Check if the session should end (user clicked Purchase on cart page)
    if (action.action === "click_button" && action.target?.toLowerCase().includes("purchase")) {
      await page.waitForTimeout(2000);
      break;
    }
  }

  return steps;
}
