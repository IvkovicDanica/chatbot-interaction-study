"use client";

import { useLanguage } from "@/lib/LanguageContext";

export function ThankYouScreen() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-8 text-center shadow-lg">
        <h1 className="mb-2 text-2xl font-bold">{t("thanks.title")}</h1>
        <p className="text-gray-600">{t("thanks.completed")}</p>
        <p className="mt-4 text-sm text-gray-400">{t("thanks.close")}</p>
      </div>
    </div>
  );
}
