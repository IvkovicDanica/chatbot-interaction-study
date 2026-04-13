import { NextResponse } from "next/server";
import { getDb } from "../../../../db/connection";

interface TaskRow {
  task_order: number;
  category: string;
  condition: string;
  started_at: string | null;
  completed_at: string | null;
  selected_product_id: string | null;
}

interface EventRow {
  event_type: string;
  event_data: string;
}

interface ChatRow {
  role: string;
  trigger_type: string | null;
  content: string;
}

interface SurveyRow {
  survey_type: string;
  responses: string;
}

interface StateRow {
  state: string;
}

interface TriggerRow {
  trigger_type: string;
  fired: number;
  suppression_reason: string | null;
}

export async function GET() {
  const db = getDb();

  const sessions = db
    .prepare("SELECT id, participant_id, counterbalance_group, created_at FROM sessions ORDER BY created_at ASC")
    .all() as Array<{ id: string; participant_id: string; counterbalance_group: number; created_at: string }>;

  const participants = sessions.map((session) => {
    const tasks = db
      .prepare(
        "SELECT task_order, category, condition, started_at, completed_at, selected_product_id FROM session_tasks WHERE session_id = ? ORDER BY task_order"
      )
      .all(session.id) as TaskRow[];

    const taskSummaries = tasks.map((task) => {
      // Duration
      const durationS =
        task.started_at && task.completed_at
          ? Math.round((new Date(task.completed_at).getTime() - new Date(task.started_at).getTime()) / 1000)
          : null;

      // Events
      const events = db
        .prepare("SELECT event_type, event_data FROM interaction_events WHERE session_id = ? AND task_index = ?")
        .all(session.id, task.task_order) as EventRow[];

      const productViews = new Set<string>();
      const productViewCounts: Record<string, number> = {};
      let searches = 0;
      let filterChanges = 0;
      let cartAdds = 0;
      let cartRemoves = 0;
      let faqVisits = 0;
      let chatOpens = 0;

      for (const evt of events) {
        const meta = JSON.parse(evt.event_data || "{}");
        switch (evt.event_type) {
          case "product_click":
          case "detail_view":
            if (meta.productId) {
              productViews.add(meta.productId);
              productViewCounts[meta.productId] = (productViewCounts[meta.productId] || 0) + 1;
            }
            break;
          case "search": searches++; break;
          case "filter_change":
          case "sort_change": filterChanges++; break;
          case "add_to_cart": cartAdds++; break;
          case "remove_from_cart": cartRemoves++; break;
          case "faq_visit":
          case "help_view": faqVisits++; break;
          case "chat_open": chatOpens++; break;
        }
      }

      const revisits = Object.values(productViewCounts).reduce((s, c) => s + Math.max(0, c - 1), 0);

      // Chat messages
      const chatMessages = db
        .prepare("SELECT role, trigger_type, content FROM chat_messages WHERE session_id = ? AND task_index = ?")
        .all(session.id, task.task_order) as ChatRow[];

      const userMessages = chatMessages.filter((m) => m.role === "user");
      const assistantMessages = chatMessages.filter((m) => m.role === "assistant" && !m.trigger_type);
      const proactiveMessages = chatMessages.filter((m) => m.trigger_type);

      // States
      const states = db
        .prepare("SELECT state FROM interaction_states WHERE session_id = ? AND task_index = ?")
        .all(session.id, task.task_order) as StateRow[];

      const stateCounts: Record<string, number> = {};
      for (const s of states) stateCounts[s.state] = (stateCounts[s.state] || 0) + 1;

      // Triggers
      const triggers = db
        .prepare("SELECT trigger_type, fired, suppression_reason FROM proactive_log WHERE session_id = ? AND task_index = ?")
        .all(session.id, task.task_order) as TriggerRow[];

      const triggersFired = triggers.filter((t) => t.fired).map((t) => t.trigger_type);
      const triggersSuppressed = triggers.filter((t) => !t.fired && t.suppression_reason).length;

      return {
        taskOrder: task.task_order,
        category: task.category,
        condition: task.condition,
        selectedProduct: task.selected_product_id,
        durationS,
        totalEvents: events.length,
        uniqueProductsViewed: productViews.size,
        productRevisits: revisits,
        searches,
        filterChanges,
        cartAdds,
        cartRemoves,
        faqVisits,
        chatOpens,
        userChatMessages: userMessages.length,
        assistantChatMessages: assistantMessages.length,
        proactiveMessages: proactiveMessages.length,
        statesDetected: stateCounts,
        triggersFired,
        triggersSuppressed,
      };
    });

    // Survey responses
    const surveys = db
      .prepare("SELECT survey_type, responses FROM survey_responses WHERE session_id = ?")
      .all(session.id) as SurveyRow[];

    const postTaskSurveys = surveys
      .filter((s) => s.survey_type === "post_task")
      .map((s) => JSON.parse(s.responses));

    const finalSurvey = surveys.find((s) => s.survey_type === "post_study");

    return {
      participantId: session.participant_id,
      sessionId: session.id,
      group: session.counterbalance_group,
      createdAt: session.created_at,
      isSimulated: session.participant_id.startsWith("SIM-"),
      tasks: taskSummaries,
      postTaskSurveys,
      finalSurvey: finalSurvey ? JSON.parse(finalSurvey.responses) : null,
    };
  });

  return NextResponse.json({
    totalParticipants: participants.length,
    humanParticipants: participants.filter((p) => !p.isSimulated).length,
    simulatedParticipants: participants.filter((p) => p.isSimulated).length,
    participants,
  });
}
