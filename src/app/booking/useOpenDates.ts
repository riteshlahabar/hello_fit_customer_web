'use client';

// Which days the date strip may offer (client, 15-12-2026): only those the
// trainer published availability for — for every session of the package, not
// only the first. `GET /slots/dates` decides; this file only asks.
//
// Null means "not answered yet", and the strip keeps every day greyed until
// it is: a day that turns grey after being clicked is worse than a short wait.

import { useEffect, useState } from 'react';
import { getOpenDates } from '@/lib/slots';

export function useOpenDates(params: {
  serviceId: string;
  packageId: string;
  addressId: string;
  trainerId: string;
}): { dates: string[] | null; error: string | null } {
  const { serviceId, packageId, addressId, trainerId } = params;
  const key = `${serviceId}|${packageId}|${addressId}|${trainerId}`;
  const ready = Boolean(serviceId && addressId);
  const [answer, setAnswer] = useState<{
    key: string;
    dates: string[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;

    void (async () => {
      const result = await getOpenDates({ serviceId, packageId, addressId, trainerId });
      if (!cancelled) setAnswer({ key, dates: result.dates, error: result.error ?? null });
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, key, serviceId, packageId, addressId, trainerId]);

  return answer?.key === key
    ? { dates: answer.dates, error: answer.error }
    : { dates: null, error: null };
}
