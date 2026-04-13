// Analyzes simulation results and generates summary statistics.
// Usage: npx tsx simulation/analyze-results.ts

import * as fs from "fs";
import * as path from "path";
import Database from "better-sqlite3";

const DB_PATH = path.join(__dirname, "..", "data.db");
const RESULTS_DIR = path.join(__dirname, "results");

interface SessionStats {
  participantId: string;
  taskCategory: string;
  condition: string;
  taskDurationS: number;
  uniqueProductsViewed: number;
  productRevisits: number;
  searchQueries: number;
  filterChanges: number;
  chatMessagesSent: number;
  proactiveMessagesReceived: number;
  cartAdds: number;
  cartRemoves: number;
  faqVisits: number;
  statesDetected: Record<string, number>;
  triggersFireed: string[];
  triggersSuppressed: string[];
}

function analyzeFromDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    console.error("Database not found at", DB_PATH);
    return;
  }

  const db = new Database(DB_PATH, { readonly: true });

  // Get all simulated sessions
  const sessions = db
    .prepare(
      `SELECT s.id, s.participant_id, s.counterbalance_group
       FROM sessions s
       WHERE s.participant_id LIKE 'SIM-%'
       ORDER BY s.participant_id`
    )
    .all() as Array<{ id: string; participant_id: string; counterbalance_group: number }>;

  if (sessions.length === 0) {
    console.log("No simulated sessions found in database.");
    console.log("Run the simulation first: npm run simulate -- 10 http://localhost:3000");
    return;
  }

  console.log(`Found ${sessions.length} simulated sessions\n`);

  const allStats: SessionStats[] = [];

  for (const session of sessions) {
    const tasks = db
      .prepare(
        `SELECT task_order, category, condition, started_at, completed_at, selected_product_id
         FROM session_tasks
         WHERE session_id = ?
         ORDER BY task_order`
      )
      .all(session.id) as Array<{
      task_order: number;
      category: string;
      condition: string;
      started_at: string | null;
      completed_at: string | null;
      selected_product_id: string | null;
    }>;

    for (const task of tasks) {
      if (!task.started_at) continue;

      const startTime = new Date(task.started_at).getTime();
      const endTime = task.completed_at
        ? new Date(task.completed_at).getTime()
        : startTime + 300000; // default 5 min

      // Get events for this task
      const events = db
        .prepare(
          `SELECT event_type, event_data, timestamp
           FROM interaction_events
           WHERE session_id = ? AND task_index = ?
           ORDER BY timestamp`
        )
        .all(session.id, task.task_order) as Array<{
        event_type: string;
        event_data: string;
        timestamp: string;
      }>;

      // Count unique products viewed
      const productViews = new Set<string>();
      const productViewCounts: Record<string, number> = {};
      let searchCount = 0;
      let filterCount = 0;
      let chatCount = 0;
      let cartAdds = 0;
      let cartRemoves = 0;
      let faqVisits = 0;

      for (const evt of events) {
        const meta = JSON.parse(evt.event_data || "{}");
        switch (evt.event_type) {
          case "product_click":
          case "detail_view":
            if (meta.productId) {
              productViews.add(meta.productId);
              productViewCounts[meta.productId] =
                (productViewCounts[meta.productId] || 0) + 1;
            }
            break;
          case "search":
            searchCount++;
            break;
          case "filter_change":
          case "sort_change":
            filterCount++;
            break;
          case "chat_message_sent":
            chatCount++;
            break;
          case "add_to_cart":
            cartAdds++;
            break;
          case "remove_from_cart":
            cartRemoves++;
            break;
          case "faq_visit":
          case "help_view":
            faqVisits++;
            break;
        }
      }

      // Count revisits (viewed same product more than once)
      const revisits = Object.values(productViewCounts).reduce(
        (sum, count) => sum + Math.max(0, count - 1),
        0
      );

      // Get interaction states
      const states = db
        .prepare(
          `SELECT state FROM interaction_states
           WHERE session_id = ? AND task_index = ?`
        )
        .all(session.id, task.task_order) as Array<{ state: string }>;

      const stateCounts: Record<string, number> = {};
      for (const s of states) {
        stateCounts[s.state] = (stateCounts[s.state] || 0) + 1;
      }

      // Get proactive trigger log
      const triggers = db
        .prepare(
          `SELECT trigger_type, fired, suppression_reason
           FROM proactive_log
           WHERE session_id = ? AND task_index = ?`
        )
        .all(session.id, task.task_order) as Array<{
        trigger_type: string;
        fired: number;
        suppression_reason: string | null;
      }>;

      const triggersFired = triggers
        .filter((t) => t.fired)
        .map((t) => t.trigger_type);
      const triggersSuppressed = triggers
        .filter((t) => !t.fired && t.suppression_reason)
        .map((t) => `${t.trigger_type}: ${t.suppression_reason}`);

      // Get proactive messages count
      const proactiveCount = db
        .prepare(
          `SELECT COUNT(*) as cnt FROM chat_messages
           WHERE session_id = ? AND task_index = ? AND role = 'assistant'
           AND trigger_type IS NOT NULL`
        )
        .get(session.id, task.task_order) as { cnt: number };

      allStats.push({
        participantId: session.participant_id,
        taskCategory: task.category,
        condition: task.condition,
        taskDurationS: Math.round((endTime - startTime) / 1000),
        uniqueProductsViewed: productViews.size,
        productRevisits: revisits,
        searchQueries: searchCount,
        filterChanges: filterCount,
        chatMessagesSent: chatCount,
        proactiveMessagesReceived: proactiveCount?.cnt || 0,
        cartAdds,
        cartRemoves,
        faqVisits,
        statesDetected: stateCounts,
        triggersFireed: triggersFired,
        triggersSuppressed,
      });
    }
  }

  db.close();

  // Print summary
  printSummary(allStats);

  // Save detailed stats
  const outFile = path.join(RESULTS_DIR, "analysis-summary.json");
  if (!fs.existsSync(RESULTS_DIR)) fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(allStats, null, 2));
  console.log(`\nDetailed stats saved to ${outFile}`);
}

function printSummary(stats: SessionStats[]) {
  console.log("=" .repeat(70));
  console.log("SIMULATION ANALYSIS SUMMARY");
  console.log("=".repeat(70));

  const conditions = ["static", "context-aware", "proactive"];

  for (const condition of conditions) {
    const tasks = stats.filter((s) => s.condition === condition);
    if (tasks.length === 0) continue;

    console.log(`\n--- Condition: ${condition.toUpperCase()} (n=${tasks.length}) ---`);

    const median = (arr: number[]) => {
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    };

    const mean = (arr: number[]) =>
      arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

    console.log(`  Task duration (median): ${median(tasks.map((t) => t.taskDurationS))}s`);
    console.log(`  Products viewed (median): ${median(tasks.map((t) => t.uniqueProductsViewed))}`);
    console.log(`  Product revisits (median): ${median(tasks.map((t) => t.productRevisits))}`);
    console.log(`  Search queries (mean): ${mean(tasks.map((t) => t.searchQueries)).toFixed(1)}`);
    console.log(`  Chat messages sent (mean): ${mean(tasks.map((t) => t.chatMessagesSent)).toFixed(1)}`);
    console.log(`  Cart adds (mean): ${mean(tasks.map((t) => t.cartAdds)).toFixed(1)}`);
    console.log(`  FAQ visits (mean): ${mean(tasks.map((t) => t.faqVisits)).toFixed(1)}`);

    if (condition === "proactive") {
      console.log(
        `  Proactive messages received (mean): ${mean(tasks.map((t) => t.proactiveMessagesReceived)).toFixed(1)}`
      );

      // Trigger breakdown
      const allTriggers = tasks.flatMap((t) => t.triggersFireed);
      const triggerCounts: Record<string, number> = {};
      for (const t of allTriggers) {
        triggerCounts[t] = (triggerCounts[t] || 0) + 1;
      }
      console.log("  Triggers fired:");
      for (const [type, count] of Object.entries(triggerCounts)) {
        console.log(`    ${type}: ${count} times (${((count / tasks.length) * 100).toFixed(0)}% of sessions)`);
      }
    }

    // State distribution
    const allStates: Record<string, number> = {};
    for (const task of tasks) {
      for (const [state, count] of Object.entries(task.statesDetected)) {
        allStates[state] = (allStates[state] || 0) + count;
      }
    }
    const totalStateSnapshots = Object.values(allStates).reduce((a, b) => a + b, 0);
    if (totalStateSnapshots > 0) {
      console.log("  State distribution:");
      for (const [state, count] of Object.entries(allStates).sort((a, b) => b[1] - a[1])) {
        console.log(
          `    ${state}: ${count} (${((count / totalStateSnapshots) * 100).toFixed(1)}%)`
        );
      }
    }
  }

  // Cross-condition comparison
  console.log("\n" + "=".repeat(70));
  console.log("CROSS-CONDITION COMPARISON");
  console.log("=".repeat(70));

  const metrics = [
    { name: "Chat messages sent", key: "chatMessagesSent" },
    { name: "Products viewed", key: "uniqueProductsViewed" },
    { name: "Task duration (s)", key: "taskDurationS" },
    { name: "Search queries", key: "searchQueries" },
  ] as const;

  for (const metric of metrics) {
    console.log(`\n${metric.name}:`);
    for (const condition of conditions) {
      const values = stats
        .filter((s) => s.condition === condition)
        .map((s) => s[metric.key as keyof SessionStats] as number);
      const sorted = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      const med = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
      console.log(
        `  ${condition.padEnd(14)} median=${med}, mean=${avg.toFixed(1)}, n=${values.length}`
      );
    }
  }
}

analyzeFromDatabase();
