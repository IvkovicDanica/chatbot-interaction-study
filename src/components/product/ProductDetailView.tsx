"use client";

import { useEffect } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/layout/StoreProvider";
import { useTracker } from "@/components/tracking/InteractionTracker";
import { useLanguage } from "@/lib/LanguageContext";
import { useProduct } from "@/lib/useProducts";

function getProductImage(productId: string): string {
  return `/images/products/${productId}.jpg`;
}

export function ProductDetailView({ fallbackProduct }: { fallbackProduct: Product }) {
  const { cart, compare } = useStore();
  const { trackEvent } = useTracker();
  const { t } = useLanguage();
  const translated = useProduct(fallbackProduct.id);
  const product = translated ?? fallbackProduct;

  useEffect(() => {
    trackEvent("detail_view", { productId: product.id });
  }, [product.id, trackEvent]);

  return (
    <div>
      <div className="mb-4">
        <Link
          href={`/category/${product.category}`}
          className="text-sm text-blue-600 hover:underline"
        >
          &larr; {t("product.backTo", { category: product.category.charAt(0).toUpperCase() + product.category.slice(1) })}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg bg-gray-50">
          <img
            src={getProductImage(product.id)}
            alt={product.name}
            className="h-48 w-full object-cover md:h-80"
          />
        </div>

        <div>
          <p className="text-sm text-gray-500">{product.brand}</p>
          <h1 data-detail-name className="mb-2 text-xl font-bold sm:text-3xl">{product.name}</h1>
          <div className="mb-3 flex flex-wrap items-center gap-2 sm:mb-4 sm:gap-3">
            <span data-detail-price className="text-xl font-bold text-blue-600 sm:text-2xl">
              ${product.price}
            </span>
            <span className="text-sm text-yellow-600">
              {product.rating} ★ ({product.reviewCount} reviews)
            </span>
          </div>
          <p data-detail-description className="mb-4 text-gray-600">{product.description}</p>

          <div className="mb-3 flex flex-wrap gap-2 sm:mb-4 sm:gap-3">
            <button
              onClick={() => {
                if (cart.isInCart(product.id)) {
                  cart.removeFromCart(product.id);
                  trackEvent("remove_from_cart", { productId: product.id });
                } else {
                  cart.addToCart(product.id);
                  trackEvent("add_to_cart", {
                    productId: product.id,
                    cartSize: cart.items.length + 1,
                  });
                }
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition sm:px-6 sm:py-2.5 sm:text-base ${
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
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition sm:px-6 sm:py-2.5 sm:text-base ${
                compare.isInCompare(product.id)
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {compare.isInCompare(product.id)
                ? `${t("product.comparing")} ✓`
                : t("product.addToCompare")}
            </button>
          </div>

          <div className="mb-4">
            <h3 className="mb-1 font-semibold text-green-700">{t("product.pros")}</h3>
            <ul className="list-inside list-disc text-sm text-gray-600">
              {product.pros.map((pro, i) => (
                <li data-pro key={i}>{pro}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-red-700">{t("product.cons")}</h3>
            <ul className="list-inside list-disc text-sm text-gray-600">
              {product.cons.map((con, i) => (
                <li data-con key={i}>{con}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="mt-6 sm:mt-8">
        <h2 className="mb-3 text-lg font-semibold sm:mb-4 sm:text-xl">{t("product.specifications")}</h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full">
            <tbody>
              {Object.entries(product.specs).map(([key, value], i) => (
                <tr
                  key={key}
                  className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}
                >
                  <td data-spec-label={key} className="px-4 py-2 text-sm font-medium capitalize text-gray-700">
                    {key.replace(/([A-Z])/g, " $1").trim()}
                  </td>
                  <td data-spec={key} className="px-4 py-2 text-sm text-gray-600">
                    {String(value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
