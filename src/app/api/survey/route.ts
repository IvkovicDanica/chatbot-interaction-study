import { NextRequest, NextResponse } from "next/server";
import * as db from "@/lib/db";
import type { SurveyType } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, taskIndex, surveyType, responses } = body;

    if (!sessionId || taskIndex === undefined || !surveyType || !responses) {
      return NextResponse.json(
        { error: "sessionId, taskIndex, surveyType, and responses are required" },
        { status: 400 }
      );
    }

    db.insertSurveyResponse({
      sessionId,
      taskIndex,
      surveyType: surveyType as SurveyType,
      responses,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/survey error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
