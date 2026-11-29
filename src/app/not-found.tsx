import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/** Shown for any address that doesn't exist, including guides that were removed or unpublished. */
export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center bg-[#f5f8ff] px-4 py-16 font-body">
      <div className="w-full max-w-md rounded-3xl border border-[#dde5f6] bg-[#ffffff] p-8 text-center shadow-[0_30px_60px_-30px_rgba(0,22,80,0.35)]">
        <p className="font-heading text-[22px] font-extrabold uppercase tracking-[0.16em] text-[#001650]">Tomevari</p>
        <h1 className="mt-6 font-heading text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-[#001650]">
          We couldn’t find that page
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#46557d]">
          The link may be old, or the guide may no longer be available. Have a look at what’s in the shop instead.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0b5cff] px-6 text-[15px] font-bold text-[#ffffff] hover:bg-[#0848e0]"
        >
          Browse the guides <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <Link href="/" className="mt-3 inline-flex min-h-11 items-center justify-center text-[15px] font-semibold text-[#0848e0] underline underline-offset-4">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
