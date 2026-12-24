export function PageHero({ title, intro }: { title: React.ReactNode; intro?: string }) {
  return (
    <header className="container-x pt-10 lg:pt-14">
      <h1 className="display max-w-3xl text-[clamp(2rem,4.4vw,3.2rem)]">{title}</h1>
      {intro && <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink">{intro}</p>}
    </header>
  );
}
