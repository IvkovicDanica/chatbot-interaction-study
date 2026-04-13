"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useChat } from "@/hooks/useChat";
import { useStore } from "@/components/layout/StoreProvider";
import { useTracker } from "@/components/tracking/InteractionTracker";
import { useExperiment } from "@/components/experiment/ExperimentFlow";
import { ProactiveListener } from "./ProactiveListener";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [hasNotification, setHasNotification] = useState(false);
  const { messages, isLoading, sendMessage, addProactiveMessage, clearMessages } = useChat();
  const { session, cart } = useStore();
  const { trackEvent } = useTracker();
  const { phase, chatClearFlag } = useExperiment();
  const { t, lang } = useLanguage();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const lastClearFlag = useRef(chatClearFlag);

  // All useEffects
  useEffect(() => {
    if (chatClearFlag !== lastClearFlag.current) {
      lastClearFlag.current = chatClearFlag;
      clearMessages();
      setIsOpen(false);
    }
  }, [chatClearFlag, clearMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setHasNotification(false);
    }
  }, [isOpen]);

  // All useCallbacks
  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setHasNotification(false);
    trackEvent("chat_open", {});
  }, [trackEvent]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    trackEvent("chat_close", {});
  }, [trackEvent]);

  const handleProactiveMessage = useCallback(
    (message: string) => {
      addProactiveMessage(message);
      if (!isOpen) {
        setHasNotification(true);
        setTimeout(() => setIsOpen(true), 500);
      }
    },
    [isOpen, addProactiveMessage]
  );

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading) return;

    const sessionId = session.session?.id;
    const taskIndex = session.session?.currentTaskIndex ?? 0;

    if (!sessionId) return;

    const context = {
      pageType: pathname,
      currentProductId: extractProductId(pathname),
      currentCategory: extractCategory(pathname),
      cartItems: cart.items,
    };

    trackEvent("chat_message_sent", { messageLength: text.length });
    sendMessage(text, sessionId, taskIndex, context, lang);
    setInput("");
  }, [input, isLoading, session.session, pathname, cart.items, trackEvent, sendMessage]);

  // Show chat during browsing phase OR on shopping pages (for simulation mode)
  const onShoppingPage = pathname?.startsWith("/category") || pathname?.startsWith("/product") || pathname === "/cart" || pathname === "/compare" || pathname === "/help";
  const chatVisible = phase === "browsing" || onShoppingPage;
  if (!chatVisible) return null;

  return (
    <>
      <ProactiveListener
        chatIsOpen={isOpen}
        onProactiveMessage={handleProactiveMessage}
      />

      {!isOpen && (
        <button
          data-chat-button
          onClick={handleOpen}
          className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl text-white shadow-lg transition hover:bg-blue-700 hover:shadow-xl sm:bottom-6 sm:right-6 sm:h-14 sm:w-14 sm:text-2xl"
          aria-label="Open chat"
        >
          💬
          {hasNotification && (
            <span data-badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              !
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div data-chat-panel className="fixed bottom-0 right-0 z-50 flex h-full w-full flex-col border-gray-200 bg-white shadow-2xl sm:bottom-6 sm:right-6 sm:h-[500px] sm:w-[380px] sm:rounded-xl sm:border">
          <div className="flex items-center justify-between rounded-t-xl bg-blue-600 px-4 py-3">
            <div>
              <h3 className="font-semibold text-white">{t("chat.title")}</h3>
              <p className="text-xs text-blue-100">
                {t("chat.subtitle")}
              </p>
            </div>
            <button
              data-chat-close
              onClick={handleClose}
              className="text-xl text-white/80 transition hover:text-white"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3">
            {messages.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-400">
                <p className="mb-2 text-2xl">👋</p>
                <p>{t("chat.greeting")}</p>
                <p className="mt-1 text-xs">
                  {t("chat.greetingSub")}
                </p>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`mb-3 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  data-chat-message
                  data-chat-role={msg.role}
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : msg.role === "proactive"
                        ? "border border-blue-200 bg-blue-50 text-gray-800"
                        : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {msg.role === "proactive" && (
                    <p className="mb-1 text-[10px] font-medium uppercase text-blue-500">
                      {t("chat.suggestion")}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.content === "" && (
              <div className="mb-3 flex justify-start">
                <div className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-400">
                  {t("chat.typing")}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-gray-200 px-4 py-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                ref={inputRef}
                data-chat-input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("chat.placeholder")}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                disabled={isLoading}
              />
              <button
                data-chat-send
                type="submit"
                disabled={!input.trim() || isLoading}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {t("chat.send")}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function extractProductId(pathname: string): string | null {
  const match = pathname.match(/^\/product\/(.+)$/);
  return match ? match[1] : null;
}

function extractCategory(pathname: string): string | null {
  const match = pathname.match(/^\/category\/(.+)$/);
  return match ? match[1] : null;
}
