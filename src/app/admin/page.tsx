"use client";

import { useEffect, useState } from "react";

interface TaskSummary {
  taskOrder: number;
  category: string;
  condition: string;
  selectedProduct: string | null;
  durationS: number | null;
  totalEvents: number;
  uniqueProductsViewed: number;
  productRevisits: number;
  searches: number;
  filterChanges: number;
  cartAdds: number;
  cartRemoves: number;
  faqVisits: number;
  chatOpens: number;
  userChatMessages: number;
  assistantChatMessages: number;
  proactiveMessages: number;
  statesDetected: Record<string, number>;
  triggersFired: string[];
  triggersSuppressed: number;
}

interface Participant {
  participantId: string;
  sessionId: string;
  group: number;
  createdAt: string;
  isSimulated: boolean;
  tasks: TaskSummary[];
  postTaskSurveys: Array<Record<string, unknown>>;
  finalSurvey: Record<string, unknown> | null;
}

interface DashboardData {
  totalParticipants: number;
  humanParticipants: number;
  simulatedParticipants: number;
  participants: Participant[];
}

const conditionColors: Record<string, string> = {
  static: "bg-gray-100 text-gray-800",
  "context-aware": "bg-blue-100 text-blue-800",
  proactive: "bg-purple-100 text-purple-800",
};

const conditionLabels: Record<string, string> = {
  static: "A (Static)",
  "context-aware": "B (Context)",
  proactive: "C (Proactive)",
};

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedParticipant, setExpandedParticipant] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "human" | "simulated">("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleDelete = async (sessionId: string, participantId: string) => {
    if (!confirm(`Delete all data for participant "${participantId}"? This cannot be undone.`)) return;
    setDeleting(sessionId);
    try {
      const res = await fetch("/api/dashboard/participant", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                totalParticipants: prev.totalParticipants - 1,
                humanParticipants: prev.participants.find((p) => p.sessionId === sessionId)?.isSimulated
                  ? prev.humanParticipants
                  : prev.humanParticipants - 1,
                simulatedParticipants: prev.participants.find((p) => p.sessionId === sessionId)?.isSimulated
                  ? prev.simulatedParticipants - 1
                  : prev.simulatedParticipants,
                participants: prev.participants.filter((p) => p.sessionId !== sessionId),
              }
            : prev
        );
      }
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <div className="p-8 text-gray-400">Loading dashboard...</div>;
  if (!data) return <div className="p-8 text-red-500">Failed to load data</div>;

  const filtered = data.participants.filter((p) => {
    if (filter === "human") return !p.isSimulated;
    if (filter === "simulated") return p.isSimulated;
    return true;
  });

  // Aggregate stats
  const allTasks = filtered.flatMap((p) => p.tasks);
  const byCondition = (condition: string) => allTasks.filter((t) => t.condition === condition);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-3xl font-bold">Study Dashboard</h1>
        <p className="mb-6 text-gray-500">Interaction-Aware Conversational Assistance</p>

        {/* Summary cards */}
        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="rounded-lg bg-white p-4 shadow">
            <p className="text-sm text-gray-500">Total Participants</p>
            <p className="text-3xl font-bold">{data.totalParticipants}</p>
          </div>
          <div className="rounded-lg bg-white p-4 shadow">
            <p className="text-sm text-gray-500">Human</p>
            <p className="text-3xl font-bold">{data.humanParticipants}</p>
          </div>
          <div className="rounded-lg bg-white p-4 shadow">
            <p className="text-sm text-gray-500">Simulated</p>
            <p className="text-3xl font-bold">{data.simulatedParticipants}</p>
          </div>
        </div>

        {/* Condition overview */}
        <div className="mb-6 grid grid-cols-3 gap-4">
          {["static", "context-aware", "proactive"].map((cond) => {
            const tasks = byCondition(cond);
            if (tasks.length === 0) return (
              <div key={cond} className="rounded-lg bg-white p-4 shadow">
                <h3 className="mb-2 font-semibold">{conditionLabels[cond]}</h3>
                <p className="text-sm text-gray-400">No data</p>
              </div>
            );
            const avg = (arr: number[]) => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : "–";
            const med = (arr: number[]) => {
              if (!arr.length) return "–";
              const s = [...arr].sort((a, b) => a - b);
              const m = Math.floor(s.length / 2);
              return s.length % 2 ? s[m] : ((s[m - 1] + s[m]) / 2).toFixed(0);
            };
            return (
              <div key={cond} className="rounded-lg bg-white p-4 shadow">
                <h3 className="mb-3 font-semibold">{conditionLabels[cond]}</h3>
                <div className="space-y-1 text-sm">
                  <Row label="Tasks" value={String(tasks.length)} />
                  <Row label="Median duration" value={`${med(tasks.filter((t) => t.durationS).map((t) => t.durationS!))}s`} />
                  <Row label="Avg products viewed" value={avg(tasks.map((t) => t.uniqueProductsViewed))} />
                  <Row label="Avg searches" value={avg(tasks.map((t) => t.searches))} />
                  <Row label="Avg chat messages" value={avg(tasks.map((t) => t.userChatMessages))} />
                  <Row label="Avg cart adds" value={avg(tasks.map((t) => t.cartAdds))} />
                  {cond === "proactive" && (
                    <Row label="Avg proactive msgs" value={avg(tasks.map((t) => t.proactiveMessages))} />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter */}
        <div className="mb-4 flex gap-2">
          {(["all", "human", "simulated"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === f ? "bg-blue-600 text-white" : "bg-white text-gray-700 shadow hover:bg-gray-50"
              }`}
            >
              {f === "all" ? `All (${data.totalParticipants})` : f === "human" ? `Human (${data.humanParticipants})` : `Simulated (${data.simulatedParticipants})`}
            </button>
          ))}
        </div>

        {/* Participant list */}
        <div className="space-y-2">
          {filtered.map((p) => {
            const isExpanded = expandedParticipant === p.sessionId;
            return (
              <div key={p.sessionId} className="rounded-lg bg-white shadow">
                {/* Header row */}
                <div className="flex w-full items-center justify-between px-4 py-3">
                  <button
                    onClick={() => setExpandedParticipant(isExpanded ? null : p.sessionId)}
                    className="flex flex-1 items-center gap-3 text-left hover:opacity-80"
                  >
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${p.isSimulated ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"}`}>
                      {p.isSimulated ? "SIM" : "HUMAN"}
                    </span>
                    <span className="font-medium">{p.participantId}</span>
                    <span className="text-sm text-gray-400">Group {p.group}</span>
                  </button>
                  <div className="flex items-center gap-4">
                    {p.tasks.map((t) => (
                      <span key={t.taskOrder} className={`rounded px-2 py-0.5 text-xs font-medium ${conditionColors[t.condition]}`}>
                        {t.category.slice(0, 4)} · {conditionLabels[t.condition]}
                      </span>
                    ))}
                    <button
                      onClick={() => handleDelete(p.sessionId, p.participantId)}
                      disabled={deleting === p.sessionId}
                      className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      {deleting === p.sessionId ? "Deleting…" : "Delete"}
                    </button>
                    <button
                      onClick={() => setExpandedParticipant(isExpanded ? null : p.sessionId)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {isExpanded ? "▲" : "▼"}
                    </button>
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t px-4 py-4">
                    {/* Task details */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {p.tasks.map((task) => (
                        <div key={task.taskOrder} className="rounded-lg border p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-semibold">Task {task.taskOrder + 1}: {task.category}</span>
                            <span className={`rounded px-2 py-0.5 text-xs font-medium ${conditionColors[task.condition]}`}>
                              {conditionLabels[task.condition]}
                            </span>
                          </div>

                          <div className="mb-3 space-y-1 text-sm">
                            <Row label="Duration" value={task.durationS ? `${task.durationS}s (${(task.durationS / 60).toFixed(1)}m)` : "–"} />
                            <Row label="Selected product" value={task.selectedProduct || "–"} />
                            <Row label="Total events" value={String(task.totalEvents)} />
                            <Row label="Products viewed" value={String(task.uniqueProductsViewed)} />
                            <Row label="Revisits" value={String(task.productRevisits)} />
                            <Row label="Searches" value={String(task.searches)} />
                            <Row label="Filter changes" value={String(task.filterChanges)} />
                            <Row label="Cart adds/removes" value={`${task.cartAdds} / ${task.cartRemoves}`} />
                            <Row label="FAQ visits" value={String(task.faqVisits)} />
                            <Row label="Chat opens" value={String(task.chatOpens)} />
                            <Row label="User messages" value={String(task.userChatMessages)} />
                            <Row label="Bot responses" value={String(task.assistantChatMessages)} />
                            {task.condition === "proactive" && (
                              <>
                                <Row label="Proactive messages" value={String(task.proactiveMessages)} />
                                <Row label="Triggers fired" value={task.triggersFired.length ? task.triggersFired.join(", ") : "none"} />
                                <Row label="Triggers suppressed" value={String(task.triggersSuppressed)} />
                              </>
                            )}
                          </div>

                          {/* States */}
                          {Object.keys(task.statesDetected).length > 0 && (
                            <div className="mb-2">
                              <p className="mb-1 text-xs font-medium text-gray-500">States detected:</p>
                              <div className="flex flex-wrap gap-1">
                                {Object.entries(task.statesDetected).map(([state, count]) => (
                                  <span key={state} className="rounded bg-gray-100 px-2 py-0.5 text-xs">
                                    {state}: {count}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Surveys */}
                    {p.postTaskSurveys.length === 0 && !p.isSimulated && (
                      <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-700">
                        No survey responses yet. Participant may not have completed the surveys.
                      </div>
                    )}
                    {p.isSimulated && p.postTaskSurveys.length === 0 && (
                      <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-500">
                        Simulated participants do not fill surveys. Only objective metrics are collected.
                      </div>
                    )}
                    {p.postTaskSurveys.length > 0 && (
                      <div className="mt-4">
                        <h4 className="mb-2 font-semibold">Post-Task Surveys</h4>
                        <div className="grid grid-cols-3 gap-4">
                          {p.postTaskSurveys.map((survey, i) => (
                            <div key={i} className="rounded-lg border p-3">
                              <p className="mb-2 text-sm font-medium">Task {i + 1}</p>
                              <div className="space-y-1 text-sm">
                                {Object.entries(survey).map(([key, val]) => (
                                  <Row key={key} label={key} value={String(val)} />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {p.finalSurvey && (
                      <div className="mt-4">
                        <h4 className="mb-2 font-semibold">Final Survey</h4>
                        <div className="rounded-lg border p-3">
                          <div className="space-y-1 text-sm">
                            {Object.entries(p.finalSurvey).map(([key, val]) => (
                              <Row key={key} label={key} value={String(val)} />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
