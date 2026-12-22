import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCategories, getCategory } from "@/lib/commerce";
import { ShopView } from "@/components/shop/ShopView";
import { loadCatalog } from "@/lib/supabase/catalog";

export async function generateStaticParams() {
  await loadCatalog();
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  await loadCatalog();
  const c = getCategory((await params).category);
  return c ? { title: c.name, description: c.description } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  await loadCatalog();
  const category = getCategory((await params).category);
  if (!category) notFound();
  return (
    <Suspense>
      <ShopView category={category} />
    </Suspense>
  );
}
