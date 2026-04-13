"use client";

import { useState, useMemo } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { useTracker } from "@/components/tracking/InteractionTracker";
import { useLanguage } from "@/lib/LanguageContext";
import { useProducts } from "@/lib/useProducts";

interface Props {
  categorySlug: string;
  fallbackProducts: Product[];
}

type SortOption = "" | "price-asc" | "price-desc" | "rating";
type PriceFilter = "" | "0-500" | "500-1000" | "1000+";

const CATEGORY_TITLE_KEYS: Record<string, "nav.laptops" | "nav.smartphones" | "nav.headphones"> = {
  laptops: "nav.laptops",
  smartphones: "nav.smartphones",
  headphones: "nav.headphones",
};

export function CategoryView({ categorySlug, fallbackProducts }: Props) {
  const [sort, setSort] = useState<SortOption>("");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("");
  const [searchQuery, setSearchQuery] = useState("");
  const { trackEvent } = useTracker();
  const { t } = useLanguage();
  const allProducts = useProducts();

  const products = useMemo(() => {
    return allProducts.filter((p) => p.category === categorySlug);
  }, [allProducts, categorySlug]);

  // Use translated products if available, fallback to server-provided
  const displayProducts = products.length > 0 ? products : fallbackProducts;
  const title = t(CATEGORY_TITLE_KEYS[categorySlug] ?? "nav.laptops");

  const filtered = useMemo(() => {
    let result = [...displayProducts];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Price filter
    if (priceFilter === "0-500") {
      result = result.filter((p) => p.price < 500);
    } else if (priceFilter === "500-1000") {
      result = result.filter((p) => p.price >= 500 && p.price <= 1000);
    } else if (priceFilter === "1000+") {
      result = result.filter((p) => p.price > 1000);
    }

    // Sort
    if (sort === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [displayProducts, sort, priceFilter, searchQuery]);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold sm:mb-6 sm:text-3xl">{title}</h1>

      <div className="mb-4 flex flex-wrap items-center gap-2 sm:mb-6 sm:gap-4">
        <input
          type="text"
          placeholder={t("product.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            trackEvent("search", { query: e.target.value });
          }}
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm sm:w-auto"
        />
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as SortOption);
            trackEvent("sort_change", { sortBy: e.target.value });
          }}
          className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm sm:flex-none"
        >
          <option value="">{t("product.sortBy")}</option>
          <option value="price-asc">{t("product.priceLowHigh")}</option>
          <option value="price-desc">{t("product.priceHighLow")}</option>
          <option value="rating">{t("product.rating")}</option>
        </select>
        <select
          value={priceFilter}
          onChange={(e) => {
            setPriceFilter(e.target.value as PriceFilter);
            trackEvent("filter_change", {
              filterName: "price",
              filterValue: e.target.value,
            });
          }}
          className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm sm:flex-none"
        >
          <option value="">{t("product.allPrices")}</option>
          <option value="0-500">{t("product.under500")}</option>
          <option value="500-1000">{t("product.500to1000")}</option>
          <option value="1000+">{t("product.over1000")}</option>
        </select>
        <span className="text-sm text-gray-500">
          {filtered.length} {filtered.length !== 1 ? t("product.products") : t("product.product")}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-500">
          {t("product.noMatch")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
