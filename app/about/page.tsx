import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { PackShot } from "@/components/product/PackShot";
import { Logo } from "@/components/layout/Logo";

export const metadata: Metadata = { title: "Our story", description: "Why Skin by Ama exists, and what we believe about everyday care." };

const values = [
  { t: "Ritual over routine", c: "Care should feel like a moment for yourself, not another task on the list. Every product is chosen to make that moment feel special." },
  { t: "Considered, not cluttered", c: "A focused edit across seven categories — fewer, better things that layer beautifully together." },
  { t: "Honest by default", c: "We describe products plainly. Ingredient lists live on every pack, and we'll always answer your questions directly." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="Our story" title={<>Care, made <em className="text-cocoa">personal.</em></>} intro="Skin by Ama is a body care and fragrance house built around one idea: that looking after your skin should feel like a pleasure." />
      <section className="container-x grid gap-14 py-24 lg:grid-cols-2 lg:gap-24 lg:py-32">
        <Reveal className="relative grid aspect-[4/5] place-items-center overflow-hidden bg-linen">
          <div data-reveal className="w-[70%]"><Logo /></div>
        </Reveal>
        <Reveal className="flex flex-col justify-center">
          <p data-reveal className="eyebrow">The beginning</p>
          <h2 data-reveal className="display mt-4 text-[clamp(2.4rem,4.5vw,4rem)]">A name, a promise.</h2>
          <div data-reveal className="mt-8 space-y-5 text-[16px] leading-[1.85] text-ink/75">
            <p>Skin by Ama carries its founder&apos;s name because every product is a personal recommendation — the lotions, creams, soaps and scents she would reach for herself.</p>
            <p>The leaf in our logo is a reminder of where good care begins: with gentle, everyday habits, practised consistently. Nothing complicated. Just the small rituals that make you feel more like yourself.</p>
          </div>
        </Reveal>
      </section>
      <section className="bg-night py-24 text-espresso lg:py-32">
        <Reveal className="container-x">
          <p data-reveal className="eyebrow !text-sand">What we believe</p>
          <div className="mt-12 grid gap-px bg-gold/15 md:grid-cols-3">
            {values.map((v, i) => (
              <div data-reveal key={v.t} className="bg-night p-8 lg:p-12">
                <span className="text-[11px] tracking-[0.24em] text-sand">0{i + 1}</span>
                <h3 className="display mt-6 text-[36px] !text-espresso">{v.t}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-espresso/70">{v.c}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
      <section className="container-x py-24 lg:py-32">
        <Reveal className="grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div data-reveal className="flex h-[360px] items-end justify-center gap-2 bg-[radial-gradient(110%_90%_at_50%_30%,#4a2f1b_0%,#1d1108_80%)] px-6">
            <PackShot form="bar" color="#3A302A" accent="#D8C3A0" label="Black Clay" className="h-[60%] w-auto" />
            <PackShot form="pump" color="#E9CFA6" accent="#3B2410" label="Golden Hour" className="h-[88%] w-auto" />
            <PackShot form="flacon" color="#C9A26B" accent="#3B2410" label="Ama Parfum" className="h-[78%] w-auto" />
          </div>
          <div>
            <h2 data-reveal className="display text-[clamp(2.4rem,4.5vw,4rem)]">Cleanse. Nourish. <em className="text-cocoa">Scent.</em></h2>
            <p data-reveal className="mt-6 max-w-lg text-[16px] leading-relaxed text-ink/75">Our collection is built to layer — a bar to begin, a lotion or cream to soften, a fragrance to finish. Start anywhere; it all works together.</p>
            <Link data-reveal href="/shop" className="btn-primary mt-10">Explore the collection <ArrowRight size={14} /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
