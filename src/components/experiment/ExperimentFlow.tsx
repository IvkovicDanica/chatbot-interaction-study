"use client";

import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useStore } from "@/components/layout/StoreProvider";
import { useLanguage } from "@/lib/LanguageContext";
import { OnboardingScreen } from "./OnboardingScreen";
import { TaskScenario } from "./TaskScenario";
import { PostTaskSurvey } from "./PostTaskSurvey";
import { FinalSurvey } from "./FinalSurvey";
import { ThankYouScreen } from "./ThankYouScreen";

export type ExperimentPhase =
  | "onboarding"
  | "task_scenario"
  | "browsing"
  | "post_task_survey"
  | "final_survey"
  | "done";

interface ExperimentContextValue {
  phase: ExperimentPhase;
  chatClearFlag: number;
  confirmPurchase: (productId: string) => void;
}

const ExperimentContext = createContext<ExperimentContextValue>({
  phase: "onboarding",
  chatClearFlag: 0,
  confirmPurchase: () => {},
});

export function useExperiment() {
  return useContext(ExperimentContext);
}

export function ExperimentFlow({ children, chatWidget }: { children: React.ReactNode; chatWidget?: React.ReactNode }) {
  const { session, cart, compare } = useStore();
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  // Bypass experiment flow for admin dashboard
  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  const [phase, setPhase] = useState<ExperimentPhase>("onboarding");
  const [currentTaskIdx, setCurrentTaskIdx] = useState(0);
  const [chatClearFlag, setChatClearFlag] = useState(0);
  const [simMode, setSimMode] = useState(false);

  // Detect simulation mode from sessionStorage after mount
  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("sim_mode") === "true") {
      const idx = parseInt(sessionStorage.getItem("sim_task_index") || "0", 10);
      setCurrentTaskIdx(idx);
      setPhase("browsing");
      setSimMode(true);
    }
  }, []);

  const requestChatClear = useCallback(() => {
    setChatClearFlag((f) => f + 1);
  }, []);

  const currentTask = session.tasks[currentTaskIdx];

  const handleOnboardingComplete = useCallback(() => {
    setPhase("task_scenario");
  }, []);

  const handleStartTask = useCallback(async () => {
    const sessionId = session.session?.id;
    if (!sessionId) return;

    // Mark task as started
    await fetch("/api/session/task", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        taskOrder: currentTaskIdx,
        action: "start",
      }),
    });

    // Navigate to the task's category page
    const category = session.tasks[currentTaskIdx]?.category;
    if (category) {
      router.push(`/category/${category}`);
    }

    setPhase("browsing");
  }, [session.session?.id, currentTaskIdx, router, session.tasks]);

  const confirmPurchase = useCallback(
    async (productId: string) => {
      const sessionId = session.session?.id;
      if (!sessionId) return;

      // Mark task as completed with selected product
      await fetch("/api/session/task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          taskOrder: currentTaskIdx,
          action: "complete",
          selectedProductId: productId,
        }),
      });

      setPhase("post_task_survey");
    },
    [session.session?.id, currentTaskIdx]
  );

  const handleSurveyComplete = useCallback(
    async (responses: Record<string, unknown>) => {
      const sessionId = session.session?.id;
      if (!sessionId) return;

      // Store survey responses
      await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          taskIndex: currentTaskIdx,
          surveyType: "post_task",
          responses,
        }),
      });

      // Move to next task or final survey
      if (currentTaskIdx < 2) {
        const nextIdx = currentTaskIdx + 1;
        setCurrentTaskIdx(nextIdx);
        session.updateTaskIndex(nextIdx);
        cart.clearCart();
        compare.clearCompare();
        requestChatClear();

        // Update session's current task index
        await fetch("/api/session/task", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            taskOrder: nextIdx,
            action: "set_current",
          }),
        });

        setPhase("task_scenario");
      } else {
        setPhase("final_survey");
      }
    },
    [session.session?.id, currentTaskIdx, cart, requestChatClear]
  );

  const handleFinalSurveyComplete = useCallback(
    async (responses: Record<string, unknown>) => {
      const sessionId = session.session?.id;
      if (!sessionId) return;

      await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          taskIndex: -1,
          surveyType: "post_study",
          responses,
        }),
      });

      setPhase("done");
    },
    [session.session?.id]
  );

  const experimentCtx: ExperimentContextValue = { phase, chatClearFlag, confirmPurchase };

  // Loading state (skip for sim mode — show children immediately)
  if (session.loading && !simMode) {
    return (
      <ExperimentContext.Provider value={experimentCtx}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-gray-400">{t("flow.loading")}</p>
        </div>
      </ExperimentContext.Provider>
    );
  }

  let content: React.ReactNode;

  switch (phase) {
    case "onboarding":
      content = <OnboardingScreen onComplete={handleOnboardingComplete} />;
      break;

    case "task_scenario":
      content = currentTask ? (
        <TaskScenario
          task={currentTask}
          taskIndex={currentTaskIdx}
          onStart={handleStartTask}
        />
      ) : null;
      break;

    case "browsing":
      content = (
        <>
          {/* Task banner */}
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 sm:px-4 sm:py-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium text-blue-800 sm:text-sm">
                  {t("flow.taskBanner", { n: String(currentTaskIdx + 1), category: currentTask?.category ?? "" })}
                </p>
                <p className="hidden text-xs text-blue-600 sm:block">
                  {t("flow.browseAndPurchase")}
                </p>
              </div>
            </div>
          </div>
          {children}
        </>
      );
      break;

    case "post_task_survey":
      content = (
        <PostTaskSurvey
          taskIndex={currentTaskIdx}
          condition={currentTask?.condition ?? "static"}
          onComplete={handleSurveyComplete}
        />
      );
      break;

    case "final_survey":
      content = <FinalSurvey onComplete={handleFinalSurveyComplete} />;
      break;

    case "done":
      content = <ThankYouScreen />;
      break;

    default:
      content = <>{children}</>;
  }

  return (
    <ExperimentContext.Provider value={experimentCtx}>
      {content}
      {chatWidget}
    </ExperimentContext.Provider>
  );
}
