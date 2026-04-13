import { NextRequest, NextResponse } from "next/server";
import * as db from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, taskOrder, action, selectedProductId } = body;

    if (!sessionId || taskOrder === undefined || !action) {
      return NextResponse.json(
        { error: "sessionId, taskOrder, and action are required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "start":
        db.startTask(sessionId, taskOrder);
        return NextResponse.json({ ok: true });

      case "complete":
        if (!selectedProductId) {
          return NextResponse.json(
            { error: "selectedProductId is required for complete action" },
            { status: 400 }
          );
        }
        db.completeTask(sessionId, taskOrder, selectedProductId);
        return NextResponse.json({ ok: true });

      case "set_current":
        db.updateCurrentTaskIndex(sessionId, taskOrder);
        return NextResponse.json({ ok: true });

      default:
        return NextResponse.json(
          { error: `Unknown action: ${action}` },
          { status: 400 }
        );
    }
  } catch (err) {
    console.error("POST /api/session/task error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
