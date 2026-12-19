import { Hero } from "@/components/home/Hero";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { Bestsellers, Bundles, NewArrivals, Ritual, SignatureScent, StoryTeaser, TrustStrip } from "@/components/home/Sections";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <CategoryShowcase />
      <Bestsellers />
      <Ritual />
      <SignatureScent />
      <NewArrivals />
      <Bundles />
      <StoryTeaser />
    </>
  );
}
