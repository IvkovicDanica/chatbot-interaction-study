import { NextRequest, NextResponse } from "next/server";
import { getEvents, getSessionTasks, getProactiveLog, insertProactiveLog, insertChatMessage } from "@/lib/db";
import { evaluateTriggers } from "@/lib/proactive-triggers";
import { buildProactiveMessages } from "@/lib/prompt-builder";
import { generateResponse } from "@/lib/llm-client";
import { gatherContext } from "@/lib/context-gatherer";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    const taskIndexStr = request.nextUrl.searchParams.get("taskIndex");
    const chatIsOpen = request.nextUrl.searchParams.get("chatIsOpen") === "true";
    const cartItemsStr = request.nextUrl.searchParams.get("cartItems") ?? "";
    const lang = request.nextUrl.searchParams.get("lang") ?? "en";

    if (!sessionId || taskIndexStr === null) {
      return NextResponse.json({ message: null });
    }

    const taskIndex = parseInt(taskIndexStr, 10);
    const cartItems = cartItemsStr ? cartItemsStr.split(",") : [];

    // Only run for proactive condition
    const tasks = getSessionTasks(sessionId);
    const currentTask = tasks[taskIndex];
    if (!currentTask || currentTask.condition !== "proactive") {
      return NextResponse.json({ message: null });
    }

    // Get events and trigger history
    const events = getEvents(sessionId, taskIndex);
    const firedTriggers = getProactiveLog(sessionId, taskIndex);

    // Evaluate triggers
    const trigger = evaluateTriggers({
      events,
      cartItems,
      firedTriggers,
      currentTime: Date.now(),
      chatIsOpen,
    });

    if (!trigger) {
      // Debug: log why no trigger fired
      const lastEvent = events.length > 0 ? events[events.length - 1] : null;
      const idleMs = lastEvent ? Date.now() - new Date(lastEvent.timestamp).getTime() : 0;
      console.log(`[proactive] No trigger. Events: ${events.length}, idle: ${Math.round(idleMs / 1000)}s, chatOpen: ${chatIsOpen}`);
      return NextResponse.json({ message: null });
    }

    // Log the trigger
    insertProactiveLog({
      sessionId,
      taskIndex,
      triggerType: trigger.triggerType,
      fired: true,
      suppressionReason: null,
      timestamp: new Date().toISOString(),
    });

    // Gather context for LLM prompt
    const context = gatherContext(sessionId, taskIndex, cartItems);

    // Generate proactive message via LLM
    const llmMessages = buildProactiveMessages(
      trigger.triggerType,
      trigger.message,
      context,
      lang
    );

    const proactiveMessage = await generateResponse(llmMessages);

    // Store proactive message in chat history
    insertChatMessage({
      sessionId,
      taskIndex,
      role: "proactive",
      content: proactiveMessage,
      condition: "proactive",
      contextSnapshot: context as unknown as Record<string, unknown>,
      triggerType: trigger.triggerType,
      responseTimeMs: null,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      message: proactiveMessage,
      triggerType: trigger.triggerType,
    });
  } catch (error) {
    console.error("Proactive API error:", error);
    return NextResponse.json({ message: null });
  }
}
