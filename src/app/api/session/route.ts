import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import {
  createSession,
  getSession,
  getParticipantCount,
  createSessionTask,
  getSessionTasks,
} from "@/lib/db";
import { getAssignment } from "@/lib/experiment";

// POST /api/session — Create a new session for a participant
export async function POST(request: NextRequest) {
  try {
    const { participantId, participantNumber: overrideNumber } = await request.json();

    if (!participantId || typeof participantId !== "string") {
      return NextResponse.json(
        { error: "participantId is required" },
        { status: 400 }
      );
    }

    // Use override number from simulation, otherwise auto-assign from DB count
    const participantNumber = overrideNumber ?? (getParticipantCount() + 1);
    const assignment = getAssignment(participantNumber);

    // Create session
    const sessionId = uuidv4();
    const session = createSession(
      sessionId,
      participantId,
      assignment.group
    );

    // Create the 3 session tasks based on counterbalance assignment
    for (const task of assignment.tasks) {
      createSessionTask(
        sessionId,
        task.order,
        task.category,
        task.condition
      );
    }

    const tasks = getSessionTasks(sessionId);

    return NextResponse.json({
      session,
      tasks,
      participantNumber,
    });
  } catch (error) {
    console.error("Session creation error:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

// GET /api/session?id=xxx — Get an existing session
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("id");

  if (!sessionId) {
    return NextResponse.json(
      { error: "Session ID is required" },
      { status: 400 }
    );
  }

  const session = getSession(sessionId);
  if (!session) {
    return NextResponse.json(
      { error: "Session not found" },
      { status: 404 }
    );
  }

  const tasks = getSessionTasks(sessionId);

  return NextResponse.json({ session, tasks });
}
