'use client';

import { RefreshCw } from 'lucide-react';

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'tomevari8@gmail.com';

/**
 * What a visitor sees when a page cannot load (for example the database is briefly unavailable).
 * Plain words and a way forward; technical details stay in the server logs, never on screen.
 */
export function ShopUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center bg-[#f5f8ff] px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#dde5f6] bg-[#ffffff] p-8 text-center shadow-[0_30px_60px_-30px_rgba(0,22,80,0.35)]">
        <p className="font-heading text-[22px] font-extrabold uppercase tracking-[0.16em] text-[#001650]">Tomevari</p>
        <h1 className="mt-6 font-heading text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-[#001650]">
          We’ll be back in a moment
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#46557d]">
          This page couldn’t load just now. Please try again in a few minutes. If you already paid for a guide, your
          download link is in your email.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0b5cff] px-6 text-[15px] font-bold text-[#ffffff] hover:bg-[#0848e0]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden /> Try again
        </button>
        <p className="mt-5 text-sm text-[#46557d]">
          Need help? Email{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-[#0848e0] underline underline-offset-4">
            {SUPPORT_EMAIL}
          </a>
        </p>
      </div>
    </div>
  );
}
