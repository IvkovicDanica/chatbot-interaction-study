"use client";

import { useState, useEffect, useCallback } from "react";

const CART_KEY = "techmart_cart";

export function useCart() {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(CART_KEY);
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
    localStorage.setItem(CART_KEY, JSON.stringify(newItems));
  }, []);

  const addToCart = useCallback(
    (productId: string) => {
      // Limit to 1 item — replaces existing selection
      persist([productId]);
    },
    [persist]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      persist(items.filter((id) => id !== productId));
    },
    [items, persist]
  );

  const isInCart = useCallback(
    (productId: string) => items.includes(productId),
    [items]
  );

  const clearCart = useCallback(() => {
    persist([]);
  }, [persist]);

  return { items, addToCart, removeFromCart, isInCart, clearCart };
}
