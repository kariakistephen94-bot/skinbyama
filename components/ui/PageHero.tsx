export function PageHero({ eyebrow, title, intro, tone = "radial-gradient(120% 90% at 50% 30%, #3a2515 0%, #1a0f07 80%)" }: { eyebrow: string; title: React.ReactNode; intro?: string; tone?: string }) {
  return (
    <header style={{ background: tone }} className="relative overflow-hidden">
      <div className="container-x pb-16 pt-20 lg:pb-24 lg:pt-28">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(3rem,8vw,7rem)]">{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink/70">{intro}</p>}
      </div>
    </header>
  );
}
