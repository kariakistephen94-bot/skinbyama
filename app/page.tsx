import { Hero } from "@/components/home/Hero";
import { Brands, Bundles, Categories, Services, TaggedProducts } from "@/components/home/Sections";
import { loadCatalog } from "@/lib/supabase/catalog";

export default async function Home() {
  await loadCatalog();
  return (
    <>
      <Hero />
      <Categories />
      <TaggedProducts tag="bestseller" title="Bestsellers" />
      <Brands />
      <TaggedProducts tag="new" title="New in" />
      <Bundles />
      <Services />
    </>
  );
}
