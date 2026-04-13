import { NextRequest, NextResponse } from "next/server";
import { insertEvents } from "@/lib/db";
import type { InteractionEvent } from "@/lib/types";

// POST /api/events — Batch ingest interaction events
export async function POST(request: NextRequest) {
  try {
    const { events } = await request.json();

    if (!Array.isArray(events) || events.length === 0) {
      return NextResponse.json(
        { error: "events array is required" },
        { status: 400 }
      );
    }

    const validEvents: InteractionEvent[] = events.map(
      (e: Record<string, unknown>) => ({
        sessionId: e.sessionId as string,
        taskIndex: e.taskIndex as number,
        eventType: e.eventType as InteractionEvent["eventType"],
        eventData: (e.eventData as Record<string, unknown>) || {},
        page: e.page as string,
        timestamp: e.timestamp as string,
      })
    );

    insertEvents(validEvents);

    return NextResponse.json({ inserted: validEvents.length });
  } catch (error) {
    console.error("Event ingestion error:", error);
    return NextResponse.json(
      { error: "Failed to ingest events" },
      { status: 500 }
    );
  }
}
