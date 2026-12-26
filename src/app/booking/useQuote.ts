'use client';

// The price of the chosen service and package, from the server. Tagged with
// the query it answers so a stale figure can never sit under a new package.
//
// Split out of `useBookingData.ts` under the 200-line rule.

import { useEffect, useState } from 'react';
import { getQuote, type Quote } from '@/lib/booking';

export function useQuote(serviceId: string, packageId: string): Quote | null {
  const [quote, setQuote] = useState<{ key: string; value: Quote | null } | null>(null);
  const key = `${serviceId}|${packageId}`;

  useEffect(() => {
    if (!serviceId) return;

    let cancelled = false;

    void (async () => {
      const result = await getQuote({ serviceId, ...(packageId ? { packageId } : {}) });
      if (!cancelled) setQuote({ key, value: result.quote ?? null });
    })();

    return () => {
      cancelled = true;
    };
  }, [serviceId, packageId, key]);

  return quote?.key === key ? quote.value : null;
}
