"use client";

import Link from "next/link";
import { useStore } from "@/components/layout/StoreProvider";
import { useLanguage } from "@/lib/LanguageContext";
import { useProducts } from "@/lib/useProducts";

export function CompareView() {
  const { compare, session } = useStore();
  const { t } = useLanguage();
  const allProducts = useProducts();

  // Only show products from the current task's category
  const currentTaskIdx = session.session?.currentTaskIndex ?? 0;
  const currentTask = session.tasks[currentTaskIdx];
  const activeCategory = currentTask?.category;

  const compareProducts = allProducts.filter(
    (p) => compare.items.includes(p.id) && (!activeCategory || p.category === activeCategory)
  );

  if (compareProducts.length === 0) {
    return (
      <div className="py-12 text-center">
        <h1 className="mb-4 text-3xl font-bold">{t("compare.title")}</h1>
        <p className="mb-6 text-gray-500">
          {t("compare.empty")}
        </p>
        <Link href={activeCategory ? `/category/${activeCategory}` : "/"} className="text-blue-600 hover:underline">
          {t("compare.browseProducts")}
        </Link>
      </div>
    );
  }

  const allSpecKeys = Array.from(
    new Set(compareProducts.flatMap((p) => Object.keys(p.specs)))
  );

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">{t("compare.title")}</h1>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="p-4 text-left text-sm font-medium text-gray-500">
                {t("compare.feature")}
              </th>
              {compareProducts.map((p) => (
                <th key={p.id} data-compare-item={p.id} className="p-4 text-center">
                  <Link
                    href={`/product/${p.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 text-lg font-bold">${p.price}</p>
                  <p className="text-sm text-yellow-600">{p.rating} ★</p>
                  <button
                    onClick={() => compare.removeFromCompare(p.id)}
                    className="mt-2 text-xs text-red-500 hover:underline"
                  >
                    {t("cart.remove")}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allSpecKeys.map((key, i) => (
              <tr
                key={key}
                className={`border-b border-gray-100 ${i % 2 === 0 ? "bg-gray-50" : ""}`}
              >
                <td className="p-3 text-sm font-medium capitalize text-gray-700">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </td>
                {compareProducts.map((p) => (
                  <td
                    key={p.id}
                    className="p-3 text-center text-sm text-gray-600"
                  >
                    {String(p.specs[key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-b border-gray-100 bg-green-50">
              <td className="p-3 text-sm font-medium text-green-700">{t("product.pros")}</td>
              {compareProducts.map((p) => (
                <td key={p.id} className="p-3 text-left text-sm text-gray-600">
                  <ul className="list-inside list-disc">
                    {p.pros.map((pro, j) => (
                      <li key={j}>{pro}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
            <tr className="bg-red-50">
              <td className="p-3 text-sm font-medium text-red-700">{t("product.cons")}</td>
              {compareProducts.map((p) => (
                <td key={p.id} className="p-3 text-left text-sm text-gray-600">
                  <ul className="list-inside list-disc">
                    {p.cons.map((con, j) => (
                      <li key={j}>{con}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
