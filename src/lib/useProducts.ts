"use client";

import productsEn from "@/data/products.json";
import productsSr from "@/data/products-sr.json";
import type { Product } from "./types";
import { useLanguage } from "./LanguageContext";

const catalogEn = productsEn as unknown as Product[];
const catalogSr = productsSr as unknown as Product[];

// Build a map for quick lookup by ID
const srMap = new Map(catalogSr.map((p) => [p.id, p]));

export function useProducts(): Product[] {
  const { lang } = useLanguage();
  return lang === "sr" ? catalogSr : catalogEn;
}

export function useProduct(id: string): Product | undefined {
  const { lang } = useLanguage();
  if (lang === "sr") {
    return srMap.get(id);
  }
  return catalogEn.find((p) => p.id === id);
}

// For server components that can't use hooks — pass both, pick on client
export { catalogEn, catalogSr };
