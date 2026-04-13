"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";

interface Props {
  onComplete: (responses: Record<string, unknown>) => void;
}

export function FinalSurvey({ onComplete }: Props) {
  const { t } = useLanguage();
  const [preferred, setPreferred] = useState("");
  const [ranking, setRanking] = useState<string[]>([]);
  const [differences, setDifferences] = useState("");
  const [generalFeedback, setGeneralFeedback] = useState("");

  const conditions = [
    { value: "first", labelKey: "final.firstTask" as const },
    { value: "second", labelKey: "final.secondTask" as const },
    { value: "third", labelKey: "final.thirdTask" as const },
  ];

  const toggleRanking = (value: string) => {
    setRanking((prev) => {
      if (prev.includes(value)) {
        return prev.filter((v) => v !== value);
      }
      if (prev.length < 3) {
        return [...prev, value];
      }
      return prev;
    });
  };

  const canSubmit = preferred && ranking.length === 3;

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-2xl font-bold">{t("final.title")}</h1>
        <p className="mb-6 text-sm text-gray-500">{t("final.intro")}</p>

        <div className="mb-6">
          <p className="mb-2 text-sm font-medium text-gray-700">
            {t("final.bestExperience")}
          </p>
          <div className="flex gap-2">
            {conditions.map((c) => (
              <button
                key={c.value}
                onClick={() => setPreferred(c.value)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition ${
                  preferred === c.value
                    ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {t(c.labelKey)}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <p className="mb-2 text-sm font-medium text-gray-700">
            {t("final.rankTasks")}
          </p>
          <div className="flex gap-2">
            {conditions.map((c) => {
              const idx = ranking.indexOf(c.value);
              return (
                <button
                  key={c.value}
                  onClick={() => toggleRanking(c.value)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm transition ${
                    idx >= 0
                      ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {idx >= 0 ? `#${idx + 1} — ` : ""}
                  {t(c.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {t("final.noticeDifferences")}
          </label>
          <textarea
            value={differences}
            onChange={(e) => setDifferences(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {t("final.otherFeedback")}
          </label>
          <textarea
            value={generalFeedback}
            onChange={(e) => setGeneralFeedback(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={() =>
            onComplete({
              preferred_task: preferred,
              ranking,
              noticed_differences: differences,
              general_feedback: generalFeedback,
            })
          }
          disabled={!canSubmit}
          className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {canSubmit ? t("final.submit") : t("final.completeAll")}
        </button>
      </div>
    </div>
  );
}
