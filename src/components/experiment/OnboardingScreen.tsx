"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/components/layout/StoreProvider";
import { useLanguage } from "@/lib/LanguageContext";

interface Props {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: Props) {
  const { t } = useLanguage();
  const [participantId, setParticipantId] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [shoppingFrequency, setShoppingFrequency] = useState("");
  const [techComfort, setTechComfort] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const { session } = useStore();

  const AGE_RANGES = ["18-24", "25-34", "35-44", "45-54", "55+"];
  const SHOPPING_FREQUENCY = [
    { key: "onboarding.shopRarely" as const, value: "rarely" },
    { key: "onboarding.shopSometimes" as const, value: "sometimes" },
    { key: "onboarding.shopOften" as const, value: "often" },
  ];
  const TECH_COMFORT = [
    { key: "onboarding.techLow" as const, value: "low" },
    { key: "onboarding.techMedium" as const, value: "medium" },
    { key: "onboarding.techHigh" as const, value: "high" },
  ];

  useEffect(() => {
    if (session.session) {
      onComplete();
    }
  }, [session.session, onComplete]);

  if (session.session) {
    return null;
  }

  const allFilled =
    participantId.trim() !== "" &&
    ageRange !== "" &&
    shoppingFrequency !== "" &&
    techComfort !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = participantId.trim();
    if (!allFilled) {
      setError(t("onboarding.fillAll"));
      return;
    }

    setIsCreating(true);
    setError("");

    try {
      const result = await session.createSession(id);

      await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: result.session.id,
          taskIndex: -1,
          surveyType: "pre_study",
          responses: {
            age_range: ageRange,
            shopping_frequency: shoppingFrequency,
            tech_comfort: techComfort,
          },
        }),
      });

      onComplete();
    } catch {
      setError(t("onboarding.sessionError"));
      setIsCreating(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-2xl font-bold">{t("onboarding.title")}</h1>
        <p className="mb-6 text-gray-600">{t("onboarding.intro")}</p>

        <div className="mb-6 rounded-lg bg-gray-50 p-4 text-sm">
          <h3 className="mb-2 font-semibold">{t("onboarding.instructions")}</h3>
          <ul className="list-inside list-disc space-y-1 text-gray-600">
            <li>{t("onboarding.inst1")}</li>
            <li>{t("onboarding.inst2")}</li>
            <li>{t("onboarding.inst3")}</li>
            <li>{t("onboarding.inst4")}</li>
            <li>{t("onboarding.inst5")}</li>
            <li>{t("onboarding.inst6")}</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {t("onboarding.participantId")}
            </label>
            <input
              type="text"
              value={participantId}
              onChange={(e) => setParticipantId(e.target.value)}
              placeholder={t("onboarding.participantPlaceholder")}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              disabled={isCreating}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {t("onboarding.ageRange")}
            </label>
            <div className="flex flex-wrap gap-2">
              {AGE_RANGES.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setAgeRange(opt)}
                  className={`rounded border px-3 py-1.5 text-sm transition ${
                    ageRange === opt
                      ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {t("onboarding.shoppingFrequency")}
            </label>
            <div className="flex flex-col gap-2">
              {SHOPPING_FREQUENCY.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setShoppingFrequency(opt.value)}
                  className={`rounded border px-3 py-2 text-left text-sm transition ${
                    shoppingFrequency === opt.value
                      ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {t(opt.key)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {t("onboarding.techComfort")}
            </label>
            <div className="flex flex-col gap-2">
              {TECH_COMFORT.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setTechComfort(opt.value)}
                  className={`rounded border px-3 py-2 text-left text-sm transition ${
                    techComfort === opt.value
                      ? "border-blue-500 bg-blue-50 font-medium text-blue-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {t(opt.key)}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={isCreating || !allFilled}
            className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {isCreating ? t("onboarding.settingUp") : t("onboarding.begin")}
          </button>
        </form>
      </div>
    </div>
  );
}
