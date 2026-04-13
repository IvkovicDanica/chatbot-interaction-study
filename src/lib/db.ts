import { getDb } from "../../db/connection";
import type {
  Session,
  SessionTask,
  InteractionEvent,
  ChatMessage,
  SurveyResponse,
  ProactiveLogEntry,
} from "./types";

// ============================================================
// Sessions
// ============================================================

export function createSession(
  id: string,
  participantId: string,
  counterbalanceGroup: number
): Session {
  const db = getDb();
  db.prepare(
    `INSERT INTO sessions (id, participant_id, counterbalance_group)
     VALUES (?, ?, ?)`
  ).run(id, participantId, counterbalanceGroup);

  return {
    id,
    participantId,
    counterbalanceGroup,
    currentTaskIndex: 0,
    createdAt: new Date().toISOString(),
  };
}

export function getSession(id: string): Session | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM sessions WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;

  if (!row) return null;
  return {
    id: row.id as string,
    participantId: row.participant_id as string,
    counterbalanceGroup: row.counterbalance_group as number,
    currentTaskIndex: row.current_task_index as number,
    createdAt: row.created_at as string,
  };
}

export function updateCurrentTaskIndex(
  sessionId: string,
  taskIndex: number
): void {
  const db = getDb();
  db.prepare("UPDATE sessions SET current_task_index = ? WHERE id = ?").run(
    taskIndex,
    sessionId
  );
}

export function getParticipantCount(): number {
  const db = getDb();
  const row = db
    .prepare("SELECT COUNT(DISTINCT participant_id) as count FROM sessions")
    .get() as { count: number };
  return row.count;
}

// ============================================================
// Session Tasks
// ============================================================

export function createSessionTask(
  sessionId: string,
  taskOrder: number,
  category: string,
  condition: string
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO session_tasks (session_id, task_order, category, condition)
     VALUES (?, ?, ?, ?)`
  ).run(sessionId, taskOrder, category, condition);
}

export function getSessionTasks(sessionId: string): SessionTask[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM session_tasks WHERE session_id = ? ORDER BY task_order"
    )
    .all(sessionId) as Record<string, unknown>[];

  return rows.map((row) => ({
    order: row.task_order as number,
    category: row.category as SessionTask["category"],
    condition: row.condition as SessionTask["condition"],
    startedAt: row.started_at as string | null,
    completedAt: row.completed_at as string | null,
    selectedProductId: row.selected_product_id as string | null,
  }));
}

export function startTask(sessionId: string, taskOrder: number): void {
  const db = getDb();
  db.prepare(
    `UPDATE session_tasks SET started_at = datetime('now')
     WHERE session_id = ? AND task_order = ?`
  ).run(sessionId, taskOrder);
}

export function completeTask(
  sessionId: string,
  taskOrder: number,
  selectedProductId: string
): void {
  const db = getDb();
  db.prepare(
    `UPDATE session_tasks SET completed_at = datetime('now'), selected_product_id = ?
     WHERE session_id = ? AND task_order = ?`
  ).run(selectedProductId, sessionId, taskOrder);
}

// ============================================================
// Interaction Events
// ============================================================

export function insertEvents(events: InteractionEvent[]): void {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO interaction_events (session_id, task_index, event_type, event_data, page, timestamp)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const insertMany = db.transaction((evts: InteractionEvent[]) => {
    for (const evt of evts) {
      stmt.run(
        evt.sessionId,
        evt.taskIndex,
        evt.eventType,
        JSON.stringify(evt.eventData),
        evt.page,
        evt.timestamp
      );
    }
  });
  insertMany(events);
}

export function getEvents(
  sessionId: string,
  taskIndex: number
): InteractionEvent[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM interaction_events
       WHERE session_id = ? AND task_index = ?
       ORDER BY timestamp ASC`
    )
    .all(sessionId, taskIndex) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: row.id as number,
    sessionId: row.session_id as string,
    taskIndex: row.task_index as number,
    eventType: row.event_type as InteractionEvent["eventType"],
    eventData: JSON.parse(row.event_data as string),
    page: row.page as string,
    timestamp: row.timestamp as string,
    serverTimestamp: row.server_timestamp as string,
  }));
}

// ============================================================
// Chat Messages
// ============================================================

export function insertChatMessage(msg: ChatMessage): number {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO chat_messages (session_id, task_index, role, content, condition, context_snapshot, trigger_type, response_time_ms, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      msg.sessionId,
      msg.taskIndex,
      msg.role,
      msg.content,
      msg.condition,
      msg.contextSnapshot ? JSON.stringify(msg.contextSnapshot) : null,
      msg.triggerType,
      msg.responseTimeMs,
      msg.timestamp
    );
  return result.lastInsertRowid as number;
}

export function getChatMessages(
  sessionId: string,
  taskIndex: number
): ChatMessage[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM chat_messages
       WHERE session_id = ? AND task_index = ?
       ORDER BY timestamp ASC`
    )
    .all(sessionId, taskIndex) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: row.id as number,
    sessionId: row.session_id as string,
    taskIndex: row.task_index as number,
    role: row.role as ChatMessage["role"],
    content: row.content as string,
    condition: row.condition as ChatMessage["condition"],
    contextSnapshot: row.context_snapshot
      ? JSON.parse(row.context_snapshot as string)
      : null,
    triggerType: row.trigger_type as string | null,
    responseTimeMs: row.response_time_ms as number | null,
    timestamp: row.timestamp as string,
  }));
}

// ============================================================
// Survey Responses
// ============================================================

export function insertSurveyResponse(survey: SurveyResponse): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO survey_responses (session_id, task_index, survey_type, responses)
     VALUES (?, ?, ?, ?)`
  ).run(
    survey.sessionId,
    survey.taskIndex,
    survey.surveyType,
    JSON.stringify(survey.responses)
  );
}

// ============================================================
// Interaction States
// ============================================================

export function insertInteractionState(
  sessionId: string,
  taskIndex: number,
  state: string,
  evidence: string[]
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO interaction_states (session_id, task_index, state, evidence)
     VALUES (?, ?, ?, ?)`
  ).run(sessionId, taskIndex, state, JSON.stringify(evidence));
}

// ============================================================
// Proactive Log
// ============================================================

export function insertProactiveLog(entry: ProactiveLogEntry): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO proactive_log (session_id, task_index, trigger_type, fired, suppression_reason)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    entry.sessionId,
    entry.taskIndex,
    entry.triggerType,
    entry.fired ? 1 : 0,
    entry.suppressionReason
  );
}

export function getProactiveLog(
  sessionId: string,
  taskIndex: number
): ProactiveLogEntry[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM proactive_log
       WHERE session_id = ? AND task_index = ?
       ORDER BY timestamp ASC`
    )
    .all(sessionId, taskIndex) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: row.id as number,
    sessionId: row.session_id as string,
    taskIndex: row.task_index as number,
    triggerType: row.trigger_type as ProactiveLogEntry["triggerType"],
    fired: Boolean(row.fired),
    suppressionReason: row.suppression_reason as string | null,
    timestamp: row.timestamp as string,
  }));
}
