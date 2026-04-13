"use client";

import { useProducts } from "@/lib/useProducts";
import { useLanguage } from "@/lib/LanguageContext";
import { ProductCard } from "@/components/product/ProductCard";
import Link from "next/link";

export default function HomePage() {
  const allProducts = useProducts();
  const { t } = useLanguage();

  const featured = [...allProducts]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  const categories = [
    { slug: "laptops", titleKey: "nav.laptops" as const },
    { slug: "smartphones", titleKey: "nav.smartphones" as const },
    { slug: "headphones", titleKey: "nav.headphones" as const },
  ];

  return (
    <div>
      <section className="mb-8 text-center sm:mb-12">
        <h1 className="mb-2 text-2xl font-bold sm:text-4xl">Welcome to TechMart</h1>
        <p className="text-sm text-gray-600 sm:text-lg">
          Find the perfect tech for your needs
        </p>
      </section>

      <section className="mb-8 grid grid-cols-1 gap-4 sm:mb-12 sm:gap-6 md:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className="rounded-lg border border-gray-200 bg-white p-5 text-center shadow-sm transition hover:shadow-md sm:p-8"
          >
            <h2 className="mb-2 text-xl font-semibold sm:text-2xl">{t(cat.titleKey)}</h2>
            <p className="mt-3 text-sm text-blue-600">
              {allProducts.filter((p) => p.category === cat.slug).length}{" "}
              {t("product.products")} &rarr;
            </p>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Featured Products</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
