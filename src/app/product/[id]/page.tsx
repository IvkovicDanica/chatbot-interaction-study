import products from "@/data/products.json";
import { Product } from "@/lib/types";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { CategoryGuard } from "@/components/experiment/CategoryGuard";

const allProducts = products as unknown as Product[];

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = allProducts.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="py-12 text-center">
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <a href="/" className="mt-4 inline-block text-blue-600 hover:underline">
          Back to Home
        </a>
      </div>
    );
  }

  return (
    <>
      <CategoryGuard currentSlug={product.category} />
      <ProductDetailView fallbackProduct={product} />
    </>
  );
}
