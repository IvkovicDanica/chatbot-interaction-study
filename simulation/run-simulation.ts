// Main simulation runner.
// Usage: npx tsx simulation/run-simulation.ts [count] [baseUrl]
// Example: npx tsx simulation/run-simulation.ts 50 http://localhost:3000

// Load .env.local before anything else
import * as fs from "fs";
import * as path from "path";
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

import { chromium, Browser } from "playwright";
import { generatePersona, personaToPrompt, TaskCategory } from "./personas";
import { runBrowsingSession, SimulationResult } from "./browser-agent";

const TASK_SCENARIOS: Record<TaskCategory, string> = {
  laptops:
    "You need a laptop for remote work: video calls, documents, and occasional photo editing.",
  smartphones:
    "You want a smartphone with an excellent camera for travel photography.",
  headphones:
    "You need headphones for a daily train commute: noise cancellation, comfort, and good battery life matter most.",
};

// Same counterbalance groups as the real experiment
const COUNTERBALANCE: Array<{
  group: number;
  tasks: Array<{ category: TaskCategory; condition: string }>;
}> = [
  {
    group: 1,
    tasks: [
      { category: "laptops", condition: "static" },
      { category: "smartphones", condition: "context-aware" },
      { category: "headphones", condition: "proactive" },
    ],
  },
  {
    group: 2,
    tasks: [
      { category: "laptops", condition: "context-aware" },
      { category: "smartphones", condition: "proactive" },
      { category: "headphones", condition: "static" },
    ],
  },
  {
    group: 3,
    tasks: [
      { category: "laptops", condition: "proactive" },
      { category: "smartphones", condition: "static" },
      { category: "headphones", condition: "context-aware" },
    ],
  },
  {
    group: 4,
    tasks: [
      { category: "smartphones", condition: "static" },
      { category: "headphones", condition: "context-aware" },
      { category: "laptops", condition: "proactive" },
    ],
  },
  {
    group: 5,
    tasks: [
      { category: "smartphones", condition: "context-aware" },
      { category: "headphones", condition: "proactive" },
      { category: "laptops", condition: "static" },
    ],
  },
  {
    group: 6,
    tasks: [
      { category: "smartphones", condition: "proactive" },
      { category: "headphones", condition: "static" },
      { category: "laptops", condition: "context-aware" },
    ],
  },
];

async function createSession(
  baseUrl: string,
  participantId: string,
  participantNumber: number
): Promise<{ sessionId: string; tasks: Array<{ category: string; condition: string }> }> {
  const res = await fetch(`${baseUrl}/api/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ participantId, participantNumber }),
  });
  const data = await res.json();
  return { sessionId: data.session.id, tasks: data.tasks };
}

async function startTask(baseUrl: string, sessionId: string, taskOrder: number): Promise<void> {
  await fetch(`${baseUrl}/api/session/task`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, taskOrder, action: "start" }),
  });
}

async function completeTask(
  baseUrl: string,
  sessionId: string,
  taskOrder: number,
  selectedProductId: string
): Promise<void> {
  await fetch(`${baseUrl}/api/session/task`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId,
      taskOrder,
      action: "complete",
      selectedProductId,
    }),
  });
}

async function setCurrentTask(baseUrl: string, sessionId: string, taskOrder: number): Promise<void> {
  await fetch(`${baseUrl}/api/session/task`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, taskOrder, action: "set_current" }),
  });
}


async function runOneSimulatedParticipant(
  browser: Browser,
  participantNumber: number,
  baseUrl: string,
  maxStepsPerTask: number
): Promise<SimulationResult[]> {
  const participantId = `SIM-${String(participantNumber).padStart(3, "0")}`;
  const groupIndex = (participantNumber - 1) % COUNTERBALANCE.length;
  const group = COUNTERBALANCE[groupIndex];

  console.log(`\n${"=".repeat(60)}`);
  console.log(`Starting ${participantId} (Group ${group.group})`);
  console.log(`${"=".repeat(60)}`);

  // Create session via API
  const { sessionId } = await createSession(baseUrl, participantId, participantNumber);
  console.log(`Session created: ${sessionId}`);

  const results: SimulationResult[] = [];

  for (let taskIdx = 0; taskIdx < 3; taskIdx++) {
    const task = group.tasks[taskIdx];
    const category = task.category as TaskCategory;

    console.log(`\n--- Task ${taskIdx + 1}/3: ${category} (${task.condition}) ---`);

    // Generate a unique persona for this task
    const persona = generatePersona(participantId, category, participantNumber);
    const scenario = TASK_SCENARIOS[category];
    const systemPrompt = personaToPrompt(persona, scenario);

    // Create a fresh browser context for each task
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();

    // Log browser console errors for debugging
    page.on("console", (msg) => {
      if (msg.type() === "error") console.log(`    [BROWSER ERROR] ${msg.text()}`);
    });
    page.on("pageerror", (err) => console.log(`    [PAGE ERROR] ${err.message}`));

    // Set session in sessionStorage BEFORE navigating so the app finds it
    // First load a page to establish the origin, then set storage
    await page.goto(baseUrl);
    await page.evaluate(
      ({ sid, tid }) => {
        sessionStorage.setItem("techmart_session_id", sid);
        sessionStorage.setItem("current_task_index", String(tid));
        // Also set a flag so ExperimentFlow can skip to browsing phase
        sessionStorage.setItem("sim_mode", "true");
        sessionStorage.setItem("sim_task_index", String(tid));
      },
      { sid: sessionId, tid: taskIdx }
    );

    // Mark task as started via API
    if (taskIdx > 0) {
      await setCurrentTask(baseUrl, sessionId, taskIdx);
    }
    await startTask(baseUrl, sessionId, taskIdx);

    const startTime = Date.now();

    // Navigate directly to the category page — bypass experiment flow UI
    // The tracking system will still log events because the session exists
    const steps = await runBrowsingSession(page, systemPrompt, baseUrl, category, maxStepsPerTask);

    // Check if purchase was completed during browsing
    const purchaseCompleted = steps.some(
      (s) => s.action === "click_button" && s.target?.toLowerCase().includes("purchase")
    );

    // Extract selected product from the browsing steps
    let selectedProductId: string | null = null;
    const addToCartSteps = steps.filter((s) => s.action === "add_to_cart" && !s.result.includes("Could not"));
    if (addToCartSteps.length > 0) {
      const lastCart = addToCartSteps[addToCartSteps.length - 1];
      selectedProductId = lastCart.target || null;
    }

    // If we still don't have a product, try to extract from the page's cart
    if (!selectedProductId) {
      selectedProductId = await page.evaluate(() => {
        const cartItem = document.querySelector("[data-cart-item]");
        return cartItem?.getAttribute("data-product-id") || null;
      });
    }

    // Last resort: pick the most-viewed product from the session
    if (!selectedProductId) {
      const detailViews = steps.filter((s) => s.action === "click_product" && s.target && !s.result.includes("Could not"));
      const viewCounts = new Map<string, number>();
      for (const s of detailViews) {
        viewCounts.set(s.target!, (viewCounts.get(s.target!) ?? 0) + 1);
      }
      if (viewCounts.size > 0) {
        selectedProductId = [...viewCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
      } else {
        selectedProductId = `${category.slice(0, -1)}-001`;
      }
    }

    // Force purchase completion if not done during browsing
    if (!purchaseCompleted) {
      console.log(`  Auto-completing purchase for ${selectedProductId}...`);
      const baseUrl_ = page.url().split("/").slice(0, 3).join("/");

      // Navigate to product and add to cart if not already in cart
      if (addToCartSteps.length === 0) {
        await page.goto(`${baseUrl_}/product/${selectedProductId}`);
        await page.waitForLoadState("networkidle").catch(() => {});
        const addBtn = await page.$(`button:has-text("Add to Cart")`);
        if (addBtn) await addBtn.click();
        await page.waitForTimeout(500);
        steps.push({ step: steps.length + 1, action: "add_to_cart", target: selectedProductId, value: "", reasoning: "Auto-completing: adding best option to cart", result: "Added to cart (auto)", timestamp: Date.now() });
      }

      // Go to cart and purchase
      await page.goto(`${baseUrl_}/cart`);
      await page.waitForLoadState("networkidle").catch(() => {});
      steps.push({ step: steps.length + 1, action: "view_cart", target: "/cart", value: "", reasoning: "Auto-completing: navigating to cart", result: "Navigated to cart (auto)", timestamp: Date.now() });

      const purchaseBtn = await page.$(`button:has-text("Purchase")`);
      if (purchaseBtn) await purchaseBtn.click();
      await page.waitForTimeout(1000);
      steps.push({ step: steps.length + 1, action: "click_button", target: "Purchase", value: "", reasoning: "Auto-completing: finalizing purchase", result: "Clicked Purchase (auto)", timestamp: Date.now() });
    }

    // Complete task via API
    await completeTask(baseUrl, sessionId, taskIdx, selectedProductId);

    const totalDurationMs = Date.now() - startTime;

    results.push({
      personaId: participantId,
      sessionId,
      taskCategory: category,
      condition: task.condition,
      steps,
      totalDurationMs,
    });

    console.log(
      `  Task completed: ${steps.length} steps, ${Math.round(totalDurationMs / 1000)}s, selected: ${selectedProductId}`
    );

    await context.close();
  }

  return results;
}

async function main() {
  const count = parseInt(process.argv[2] || "10", 10);
  const baseUrl = process.argv[3] || "http://localhost:3000";
  const maxSteps = parseInt(process.argv[4] || "45", 10);
  const startFrom = parseInt(process.argv[5] || "1", 10);

  console.log(`Simulation: ${count} participants, base URL: ${baseUrl}`);
  console.log(`Max steps per task: ${maxSteps}, starting from participant #${startFrom}`);
  console.log(`Make sure the dev server is running at ${baseUrl}\n`);

  // Create output directory
  const outDir = path.join(__dirname, "results");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const headless = process.argv.includes("--headless");
  const browser = await chromium.launch({ headless });
  const allResults: SimulationResult[] = [];

  for (let i = 0; i < count; i++) {
    const participantNum = startFrom + i;
    try {
      const results = await runOneSimulatedParticipant(browser, participantNum, baseUrl, maxSteps);
      allResults.push(...results);

      // Save incrementally after each participant
      const participantFile = path.join(outDir, `SIM-${String(participantNum).padStart(3, "0")}.json`);
      fs.writeFileSync(participantFile, JSON.stringify(results, null, 2));
    } catch (err) {
      console.error(`\nERROR with participant ${participantNum}:`, (err as Error).message);
      // Continue with next participant
    }
  }

  // Save combined results
  const combinedFile = path.join(outDir, `simulation-combined-${Date.now()}.json`);
  fs.writeFileSync(combinedFile, JSON.stringify(allResults, null, 2));
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Simulation complete. ${allResults.length / 3} participants, ${allResults.length} tasks.`);
  console.log(`Results saved to ${outDir}/`);

  await browser.close();
}

main().catch(console.error);
