"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/layout/StoreProvider";
import { useTracker } from "@/components/tracking/InteractionTracker";
import { useLanguage } from "@/lib/LanguageContext";

function getProductImage(productId: string): string {
  return `/images/products/${productId}.jpg`;
}

export function ProductCard({ product }: { product: Product }) {
  const { cart, compare } = useStore();
  const { trackEvent } = useTracker();
  const { t } = useLanguage();

  return (
    <div data-product-id={product.id} className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:shadow-md sm:p-4">
      <Link
        href={`/product/${product.id}`}
        onClick={() =>
          trackEvent("product_click", { productId: product.id })
        }
      >
        <div className="mb-2 overflow-hidden rounded bg-gray-50 sm:mb-3">
          <img
            src={getProductImage(product.id)}
            alt={product.name}
            className="h-28 w-full object-cover sm:h-40"
          />
        </div>
        <h3 className="font-medium">{product.name}</h3>
        <p className="text-sm text-gray-500">{product.brand}</p>
        <p className="mt-1 text-sm text-gray-600">{product.summary}</p>
        <div className="mt-2 flex items-center justify-between">
          <span data-price className="text-lg font-bold">${product.price}</span>
          <span data-rating className="text-sm text-yellow-600">
            {product.rating} ★ ({product.reviewCount})
          </span>
        </div>
      </Link>
      <div className="mt-2 flex flex-wrap gap-1">
        {product.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => {
            if (cart.isInCart(product.id)) {
              cart.removeFromCart(product.id);
              trackEvent("remove_from_cart", { productId: product.id });
            } else {
              cart.addToCart(product.id);
              trackEvent("add_to_cart", { productId: product.id });
            }
          }}
          className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition ${
            cart.isInCart(product.id)
              ? "bg-green-100 text-green-700 hover:bg-green-200"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {cart.isInCart(product.id) ? `${t("product.inCart")} ✓` : t("product.addToCart")}
        </button>
        <button
          onClick={() => {
            if (compare.isInCompare(product.id)) {
              compare.removeFromCompare(product.id);
            } else {
              compare.addToCompare(product.id);
              trackEvent("comparison_click", { productId: product.id });
            }
          }}
          className={`rounded border px-3 py-1.5 text-xs font-medium transition ${
            compare.isInCompare(product.id)
              ? "border-blue-300 bg-blue-50 text-blue-700"
              : "border-gray-300 text-gray-600 hover:bg-gray-50"
          }`}
        >
          {compare.isInCompare(product.id) ? t("product.comparing") : t("product.compare")}
        </button>
      </div>
    </div>
  );
}
