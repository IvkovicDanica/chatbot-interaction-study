"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { useProducts } from "@/lib/useProducts";

interface Props {
  category: string;
  onSelect: (productId: string) => void;
  onBack: () => void;
}

export function ProductSelection({ category, onSelect, onBack }: Props) {
  const { t } = useLanguage();
  const allProducts = useProducts();
  const [selected, setSelected] = useState<string | null>(null);
  const categoryProducts = allProducts.filter((p) => p.category === category);

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-2xl font-bold">{t("selection.title")}</h1>
        <p className="mb-6 text-gray-600">
          {t("selection.instruction")}
        </p>

        <div className="mb-6 space-y-2">
          {categoryProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => setSelected(product.id)}
              className={`w-full rounded-lg border p-3 text-left transition ${
                selected === product.id
                  ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.brand}</p>
                </div>
                <span className="font-bold">${product.price}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="flex-1 rounded-lg border border-gray-300 py-2.5 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            {t("selection.goBack")}
          </button>
          <button
            onClick={() => selected && onSelect(selected)}
            disabled={!selected}
            className="flex-1 rounded-lg bg-green-600 py-2.5 font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            {t("selection.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}
