"use client";

import Link from "next/link";
import { useStore } from "@/components/layout/StoreProvider";
import { useTracker } from "@/components/tracking/InteractionTracker";
import { useExperiment } from "@/components/experiment/ExperimentFlow";
import { useLanguage } from "@/lib/LanguageContext";
import { useProducts } from "@/lib/useProducts";

export function CartView() {
  const { cart } = useStore();
  const { trackEvent } = useTracker();
  const { confirmPurchase, phase } = useExperiment();
  const { t } = useLanguage();
  const allProducts = useProducts();
  const cartProducts = allProducts.filter((p) => cart.items.includes(p.id));

  if (cartProducts.length === 0) {
    return (
      <div>
        <h1 className="mb-6 text-3xl font-bold">{t("cart.title")}</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-500">{t("cart.empty")}</p>
          <Link
            href="/"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            {t("cart.continueShopping")}
          </Link>
        </div>
      </div>
    );
  }

  const total = cartProducts.reduce((sum, p) => sum + p.price, 0);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">{t("cart.title")}</h1>

      <div className="space-y-4">
        {cartProducts.map((product) => (
          <div
            key={product.id}
            className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded bg-gray-100 text-3xl">
              {product.category === "laptops"
                ? "💻"
                : product.category === "smartphones"
                  ? "📱"
                  : "🎧"}
            </div>
            <div className="flex-1">
              <Link
                href={`/product/${product.id}`}
                className="font-medium hover:text-blue-600"
              >
                {product.name}
              </Link>
              <p className="text-sm text-gray-500">{product.brand}</p>
            </div>
            <span className="text-lg font-bold">${product.price}</span>
            <button
              onClick={() => {
                cart.removeFromCart(product.id);
                trackEvent("remove_from_cart", { productId: product.id });
              }}
              className="rounded border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
            >
              {t("cart.remove")}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold">{t("cart.total")}</span>
          <span className="text-2xl font-bold text-blue-600">
            ${total.toFixed(2)}
          </span>
        </div>
        {phase === "browsing" && cartProducts.length === 1 && (
          <button
            onClick={() => {
              trackEvent("purchase", { productId: cartProducts[0].id });
              confirmPurchase(cartProducts[0].id);
            }}
            className="mt-4 w-full rounded-lg bg-green-600 py-3 text-lg font-semibold text-white transition hover:bg-green-700"
          >
            {t("cart.purchase")}
          </button>
        )}
      </div>
    </div>
  );
}
