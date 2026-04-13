import { NextRequest, NextResponse } from "next/server";
import { getDb } from "../../../../db/connection";

export async function GET(req: NextRequest) {
  const db = getDb();
  const format = req.nextUrl.searchParams.get("format") ?? "json";

  const sessions = db.prepare("SELECT * FROM sessions").all();
  const sessionTasks = db.prepare("SELECT * FROM session_tasks").all() as Record<string, unknown>[];
  const interactionEvents = db.prepare("SELECT * FROM interaction_events ORDER BY timestamp ASC").all();
  const chatMessages = db.prepare("SELECT * FROM chat_messages ORDER BY timestamp ASC").all() as Record<string, unknown>[];
  const surveyResponses = db.prepare("SELECT * FROM survey_responses").all();
  const proactiveLog = db.prepare("SELECT * FROM proactive_log").all();

  // Compute derived metrics per task
  const taskMetrics = sessionTasks.map((task) => {
    const sid = task.session_id as string;
    const ti = task.task_order as number;

    // Duration
    const startedAt = task.started_at as string | null;
    const completedAt = task.completed_at as string | null;
    const durationS = startedAt && completedAt
      ? Math.round((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000)
      : null;

    // Chat engagement
    const msgs = chatMessages.filter(
      (m) => m.session_id === sid && m.task_index === ti
    );
    const userMessages = msgs.filter((m) => m.role === "user").length;
    const botMessages = msgs.filter((m) => m.role === "assistant" && !m.trigger_type).length;
    const proactiveMessages = msgs.filter((m) => m.trigger_type).length;
    const chatOpened = userMessages > 0 || botMessages > 0 || proactiveMessages > 0;

    return {
      session_id: sid,
      task_order: ti,
      category: task.category,
      condition: task.condition,
      selected_product_id: task.selected_product_id,
      duration_seconds: durationS,
      user_messages: userMessages,
      bot_messages: botMessages,
      proactive_messages: proactiveMessages,
      chat_engaged: chatOpened ? 1 : 0,
    };
  });

  if (format === "csv") {
    const csvSections = [
      toCSV("sessions", sessions),
      toCSV("session_tasks", sessionTasks),
      toCSV("interaction_events", interactionEvents),
      toCSV("chat_messages", chatMessages),
      toCSV("survey_responses", surveyResponses),
      toCSV("proactive_log", proactiveLog),
      toCSV("task_metrics", taskMetrics),
    ].join("\n\n");

    return new Response(csvSections, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="study-export-${Date.now()}.csv"`,
      },
    });
  }

  const data = {
    exportedAt: new Date().toISOString(),
    sessions,
    sessionTasks,
    interactionEvents,
    chatMessages,
    surveyResponses,
    proactiveLog,
    taskMetrics,
  };

  return NextResponse.json(data, {
    headers: {
      "Content-Disposition": `attachment; filename="study-export-${Date.now()}.json"`,
    },
  });
}

function toCSV(tableName: string, rows: unknown[]): string {
  const typedRows = rows as Record<string, unknown>[];
  if (typedRows.length === 0) return `# ${tableName}\n(no data)`;
  const headers = Object.keys(typedRows[0]);
  const lines = typedRows.map((row) =>
    headers.map((h) => {
      const val = row[h];
      const str = typeof val === "object" ? JSON.stringify(val) : String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    }).join(",")
  );
  return `# ${tableName}\n${headers.join(",")}\n${lines.join("\n")}`;
}
