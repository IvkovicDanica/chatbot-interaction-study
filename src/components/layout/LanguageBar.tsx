"use client";

import { useLanguage } from "@/lib/LanguageContext";
import type { Language } from "@/lib/translations";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "sr", label: "SR" },
];

export function LanguageBar() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center justify-end bg-gray-100 px-4 py-1.5 text-sm">
      <div className="flex gap-1">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => setLang(l.code)}
            className={`rounded px-2.5 py-0.5 text-xs font-medium transition ${
              lang === l.code
                ? "bg-blue-600 text-white"
                : "text-gray-500 hover:bg-gray-200"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}
