import { NextRequest, NextResponse } from "next/server";
import { getDb } from "../../../../../db/connection";

export async function DELETE(req: NextRequest) {
  const { sessionId } = await req.json();

  if (!sessionId || typeof sessionId !== "string") {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const db = getDb();

  const deleteAll = db.transaction(() => {
    for (const table of [
      "proactive_log",
      "interaction_states",
      "chat_messages",
      "interaction_events",
      "survey_responses",
      "session_tasks",
    ]) {
      db.prepare(`DELETE FROM ${table} WHERE session_id = ?`).run(sessionId);
    }
    db.prepare("DELETE FROM sessions WHERE id = ?").run(sessionId);
  });

  deleteAll();

  return NextResponse.json({ success: true });
}
