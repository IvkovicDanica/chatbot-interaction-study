"use client";

import type { SessionTask } from "@/lib/types";
import { useLanguage } from "@/lib/LanguageContext";

interface Props {
  task: SessionTask;
  taskIndex: number;
  onStart: () => void;
}

export function TaskScenario({ task, taskIndex, onStart }: Props) {
  const { t } = useLanguage();

  const titleKey = `task.${task.category}.title` as const;
  const scenarioKey = `task.${task.category}.scenario` as const;

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
        <div className="mb-4 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
          {t("task.taskOf3", { n: String(taskIndex + 1) })}
        </div>

        <h1 className="mb-4 text-2xl font-bold">{t(titleKey)}</h1>

        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <p className="text-gray-700">{t(scenarioKey)}</p>
        </div>

        <div className="mb-6 text-sm text-gray-500">
          <p>{t("task.browseInstructions")}</p>
          <p className="mt-2">{t("task.purchaseInstructions")}</p>
        </div>

        <button
          onClick={onStart}
          className="w-full rounded-lg bg-blue-600 py-3 text-lg font-medium text-white transition hover:bg-blue-700"
        >
          {t("task.startTask")}
        </button>
      </div>
    </div>
  );
}
