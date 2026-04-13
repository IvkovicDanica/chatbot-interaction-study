"use client";

import { useState } from "react";
import type { Condition } from "@/lib/types";
import { useLanguage } from "@/lib/LanguageContext";

interface Props {
  taskIndex: number;
  condition: Condition;
  onComplete: (responses: Record<string, unknown>) => void;
}

const BASE_QUESTION_KEYS = [
  { key: "helpfulness", labelKey: "survey.helpfulness" },
  { key: "understanding", labelKey: "survey.understanding" },
  { key: "ease_of_use", labelKey: "survey.easeOfUse" },
  { key: "decision_confidence", labelKey: "survey.decisionConfidence" },
  { key: "task_easier", labelKey: "survey.taskEasier" },
  { key: "intrusiveness", labelKey: "survey.intrusiveness", reverse: true },
  { key: "trust", labelKey: "survey.trust" },
  { key: "attention_check", labelKey: "survey.attentionCheck", attention: true },
] as const;

const PROACTIVE_QUESTION_KEYS = [
  { key: "timing", labelKey: "survey.timing" },
] as const;

const LIKERT_LABEL_KEYS = [
  "survey.stronglyDisagree",
  "survey.disagree",
  "survey.somewhatDisagree",
  "survey.neutral",
  "survey.somewhatAgree",
  "survey.agree",
  "survey.stronglyAgree",
] as const;

export function PostTaskSurvey({ taskIndex, condition, onComplete }: Props) {
  const { t } = useLanguage();
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [manipCheck, setManipCheck] = useState<string | null>(null);
  const [openFeedback, setOpenFeedback] = useState("");

  const questions = condition === "proactive"
    ? [...BASE_QUESTION_KEYS, ...PROACTIVE_QUESTION_KEYS]
    : BASE_QUESTION_KEYS;

  const allAnswered = questions.every((q) => ratings[q.key]) && manipCheck !== null;

  const handleSubmit = () => {
    if (!allAnswered) return;
    onComplete({
      ...ratings,
      context_awareness_check: manipCheck,
      condition,
      open_feedback: openFeedback,
    });
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
        <div className="mb-1 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
          {t("survey.taskSurvey", { n: String(taskIndex + 1) })}
        </div>
        <h1 className="mb-2 text-2xl font-bold">{t("survey.howWas")}</h1>
        <p className="mb-6 text-sm text-gray-500">{t("survey.rateAgreement")}</p>

        <div className="space-y-5">
          {questions.map((q) => (
            <div key={q.key}>
              <p className="mb-2 text-sm font-medium text-gray-700">
                {t(q.labelKey)}
              </p>
              <div className="flex gap-1">
                {LIKERT_LABEL_KEYS.map((labelKey, idx) => {
                  const value = idx + 1;
                  return (
                    <button
                      key={value}
                      onClick={() =>
                        setRatings((prev) => ({ ...prev, [q.key]: value }))
                      }
                      className={`flex-1 rounded border px-1 py-1.5 text-center transition ${
                        ratings[q.key] === value
                          ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                          : "border-gray-200 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      <div className="text-xs">{value}</div>
                      <div className="mt-0.5 text-[9px] leading-tight">{t(labelKey)}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-gray-700">
            {t("survey.manipCheck")}
          </p>
          <div className="flex gap-2">
            {([
              { value: "Yes", labelKey: "survey.yes" as const },
              { value: "No", labelKey: "survey.no" as const },
              { value: "N/A", labelKey: "survey.didntUse" as const },
            ]).map((opt) => (
              <button
                key={opt.value}
                onClick={() => setManipCheck(opt.value)}
                className={`flex-1 rounded border px-3 py-2 text-sm transition ${
                  manipCheck === opt.value
                    ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                    : "border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {t("survey.additionalComments")}
          </label>
          <textarea
            value={openFeedback}
            onChange={(e) => setOpenFeedback(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder={t("survey.commentPlaceholder")}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {allAnswered ? t("survey.submitContinue") : t("survey.answerAll")}
        </button>
      </div>
    </div>
  );
}
