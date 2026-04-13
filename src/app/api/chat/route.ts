import { NextRequest } from "next/server";
import { streamChat } from "@/lib/llm-client";
import { buildMessages } from "@/lib/prompt-builder";
import {
  insertChatMessage,
  getChatMessages,
  getSessionTasks,
  getSession,
} from "@/lib/db";
import { gatherContext } from "@/lib/context-gatherer";
import type { Condition } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      sessionId,
      taskIndex,
      message,
      context: clientContext,
      lang,
    }: {
      sessionId: string;
      taskIndex: number;
      message: string;
      context?: {
        pageType?: string;
        currentProductId?: string | null;
        currentCategory?: string | null;
        cartItems?: string[];
      };
      lang?: string;
    } = body;

    if (!sessionId || !message) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const session = getSession(sessionId);
    if (!session) {
      return new Response(
        JSON.stringify({ error: "Session not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const tasks = getSessionTasks(sessionId);
    const currentTask = tasks[taskIndex];
    const condition: Condition = currentTask?.condition ?? "static";

    // Gather full server-side context from DB (for conditions B and C)
    const fullContext =
      condition !== "static"
        ? gatherContext(sessionId, taskIndex, clientContext?.cartItems ?? [], {
            pageType: clientContext?.pageType,
            currentProductId: clientContext?.currentProductId,
            currentCategory: clientContext?.currentCategory,
          })
        : null;

    // Get chat history
    const history = getChatMessages(sessionId, taskIndex);
    const chatHistory = history.map((m) => ({
      role:
        m.role === "proactive"
          ? ("assistant" as const)
          : (m.role as "user" | "assistant"),
      content: m.content,
    }));

    // Store user message
    insertChatMessage({
      sessionId,
      taskIndex,
      role: "user",
      content: message,
      condition,
      contextSnapshot: fullContext
        ? (fullContext as unknown as Record<string, unknown>)
        : null,
      triggerType: null,
      responseTimeMs: null,
      timestamp: new Date().toISOString(),
    });

    // Build LLM messages with real context
    const llmMessages = buildMessages(
      condition,
      message,
      chatHistory,
      fullContext,
      lang
    );

    // Stream response
    const startTime = Date.now();
    const stream = await streamChat(llmMessages);
    let fullResponse = "";

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content ?? "";
            if (content) {
              fullResponse += content;
              controller.enqueue(encoder.encode(content));
            }
          }

          const responseTimeMs = Date.now() - startTime;
          insertChatMessage({
            sessionId,
            taskIndex,
            role: "assistant",
            content: fullResponse,
            condition,
            contextSnapshot: fullContext
              ? (fullContext as unknown as Record<string, unknown>)
              : null,
            triggerType: null,
            responseTimeMs,
            timestamp: new Date().toISOString(),
          });

          controller.close();
        } catch (err) {
          console.error("Stream error:", err);
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process chat message" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
