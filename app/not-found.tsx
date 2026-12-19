import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-4 text-[clamp(3rem,8vw,6rem)]">This page has <em className="text-cocoa">wandered off.</em></h1>
      <p className="mt-4 text-[15px] text-clay">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <div className="mt-10 flex gap-3"><Link href="/" className="btn-primary">Home</Link><Link href="/shop" className="btn-ghost">Shop</Link></div>
    </div>
  );
}
