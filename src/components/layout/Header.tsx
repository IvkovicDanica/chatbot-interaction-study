"use client";

import Link from "next/link";
import { useStore } from "./StoreProvider";
import { useLanguage } from "@/lib/LanguageContext";

const CATEGORY_NAV: Record<string, "nav.laptops" | "nav.smartphones" | "nav.headphones"> = {
  laptops: "nav.laptops",
  smartphones: "nav.smartphones",
  headphones: "nav.headphones",
};

export function Header() {
  const { cart, compare, session } = useStore();
  const { t } = useLanguage();

  // Get current task's category to restrict navigation
  let currentTaskIdx = session.session?.currentTaskIndex ?? 0;
  if (typeof window !== "undefined" && sessionStorage.getItem("sim_mode") === "true") {
    currentTaskIdx = parseInt(sessionStorage.getItem("sim_task_index") || "0", 10);
  }
  const currentTask = session.tasks[currentTaskIdx];
  const activeCategory = currentTask?.category;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link
          href={activeCategory ? `/category/${activeCategory}` : "/"}
          className="text-xl font-bold text-blue-600"
        >
          TechMart
        </Link>
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          {activeCategory ? (
            <Link
              href={`/category/${activeCategory}`}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
            >
              {t(CATEGORY_NAV[activeCategory] ?? "nav.laptops")}
            </Link>
          ) : (
            <>
              <Link
                href="/category/laptops"
                className="text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
              >
                {t("nav.laptops")}
              </Link>
              <Link
                href="/category/smartphones"
                className="text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
              >
                {t("nav.smartphones")}
              </Link>
              <Link
                href="/category/headphones"
                className="text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
              >
                {t("nav.headphones")}
              </Link>
            </>
          )}
          <Link
            href={`/compare${compare.items.length > 0 ? `?ids=${compare.items.join(",")}` : ""}`}
            className="relative text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
          >
            {t("nav.compare")}
            {compare.items.length > 0 && (
              <span className="absolute -right-3 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                {compare.items.length}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="relative text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
          >
            {t("nav.cart")}
            {cart.items.length > 0 && (
              <span className="absolute -right-3 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                {cart.items.length}
              </span>
            )}
          </Link>
          <Link
            href="/help"
            className="text-xs font-medium text-gray-600 hover:text-gray-900 sm:text-sm"
          >
            {t("nav.help")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
