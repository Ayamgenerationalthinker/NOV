'use client';

import * as React from 'react';
import { ShopUnavailable } from '@/components/feedback/shop-unavailable';

export default function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('Unhandled runtime error:', error);
  }, [error]);

  return <ShopUnavailable onRetry={() => reset()} />;
}
