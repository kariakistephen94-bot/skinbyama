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
  const title = p.brand ? `${p.brand} ${p.name}` : p.name;
  return { title, description: p.summary, openGraph: { title, description: p.summary } };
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
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "NGN",
      lowPrice: fromPrice(product),
      highPrice: Math.max(...product.variants.map((v) => v.price)),
      seller: { "@type": "Organization", name: "Skin by Ama" },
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
