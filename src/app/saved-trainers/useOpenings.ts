'use client';

// The "Available for booking" tab's answer, asked for only when the tab is
// opened: it takes a few requests per trainer, and most visits never need it.

import { useEffect, useRef, useState } from 'react';
import { getAddresses } from '@/lib/addresses';
import { trainerOpening, type Opening } from '@/lib/trainer-openings';

/** Trainers asked about at the same time. */
const AT_ONCE = 3;

export type OpeningsState = 'idle' | 'checking' | 'ready' | 'no-address' | 'failed';

export function useOpenings() {
  const [state, setState] = useState<OpeningsState>('idle');
  const [openings, setOpenings] = useState<Record<string, Opening>>({});
  const left = useRef(false);

  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
    };
  }, []);

  async function check(trainerIds: string[]) {
    if (state === 'checking') return;
    setState('checking');

    const addresses = await getAddresses();
    if (!addresses) return setState('failed');
    // The default address is first, the one the booking page starts with.
    const address = addresses[0];
    if (!address) return setState('no-address');

    const waiting = trainerIds.filter((id) => (openings[id] ?? 'unknown') === 'unknown');
    const worker = async () => {
      for (let id = waiting.shift(); id && !left.current; id = waiting.shift()) {
        const trainerId = id;
        const opening = await trainerOpening(trainerId, address.id);
        setOpenings((current) => ({ ...current, [trainerId]: opening }));
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));

    setState('ready');
  }

  return { state, openings, check };
}
