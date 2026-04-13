import products from "@/data/products.json";
import { Product } from "@/lib/types";
import { CategoryView } from "@/components/product/CategoryView";
import { CategoryGuard } from "@/components/experiment/CategoryGuard";

const allProducts = products as unknown as Product[];

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const categoryProducts = allProducts.filter((p) => p.category === slug);

  return (
    <>
      <CategoryGuard currentSlug={slug} />
      <CategoryView categorySlug={slug} fallbackProducts={categoryProducts} />
    </>
  );
}
