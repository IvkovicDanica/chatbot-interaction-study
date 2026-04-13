"use client";

import { useState, useEffect, useCallback } from "react";

const COMPARE_KEY = "techmart_compare";
const MAX_COMPARE = 3;

export function useCompare() {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(COMPARE_KEY);
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch {
        setItems([]);
      }
    }
  }, []);

  const persist = useCallback((newItems: string[]) => {
    setItems(newItems);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(newItems));
  }, []);

  const addToCompare = useCallback(
    (productId: string) => {
      if (!items.includes(productId) && items.length < MAX_COMPARE) {
        persist([...items, productId]);
      }
    },
    [items, persist]
  );

  const removeFromCompare = useCallback(
    (productId: string) => {
      persist(items.filter((id) => id !== productId));
    },
    [items, persist]
  );

  const isInCompare = useCallback(
    (productId: string) => items.includes(productId),
    [items]
  );

  const clearCompare = useCallback(() => {
    persist([]);
  }, [persist]);

  return { items, addToCompare, removeFromCompare, isInCompare, clearCompare };
}
