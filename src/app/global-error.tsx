'use client';

import * as React from 'react';
import { ShopUnavailable } from '@/components/feedback/shop-unavailable';
import './globals.css';

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('Unhandled root layout error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f5f8ff] antialiased">
        <ShopUnavailable onRetry={() => window.location.reload()} />
      </body>
    </html>
  );
}
