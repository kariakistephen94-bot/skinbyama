import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getProducts, fromPrice } from "@/lib/commerce";
import { ProductDetail } from "@/components/product/ProductDetail";
import { loadCatalog } from "@/lib/supabase/catalog";

export async function generateStaticParams() {
  await loadCatalog();
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await loadCatalog();
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.summary, openGraph: { title: p.name, description: p.summary } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await loadCatalog();
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: "Skin by Ama" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "NGN",
      lowPrice: fromPrice(product),
      highPrice: Math.max(...product.variants.map((v) => v.price)),
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail key={product.id} product={product} />
    </>
  );
}
