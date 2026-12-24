"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="display text-[clamp(2rem,4.4vw,3.2rem)]">Something went wrong.</h1>
      <p className="mt-4 text-[15px] text-clay">Please try again. If it keeps happening, let us know and we&apos;ll sort it out.</p>
      <button onClick={reset} className="btn-primary mt-10">Try again</button>
    </div>
  );
}
