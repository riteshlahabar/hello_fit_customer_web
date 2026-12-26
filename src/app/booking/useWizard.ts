'use client';

// The booking wizard's state: the choices, what the API says about them, and
// moving between the steps. `BookingWizard` is the panels and nothing else.
//
// Choices can arrive in the link (see `bookingLink.ts`), so they are checked
// against the live days and times before they are trusted (`settle.ts`).

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { ApiAddress } from '@/lib/profile';
import { setReturnPath } from '@/lib/session-expiry';
import type { Slot } from '@/lib/slots';
import { useUnpaid } from '@/lib/unpaid-booking';
import { bookingLink } from './bookingLink';
import { checkoutQuery, resolveDraft } from './resolveDraft';
import { settleSlot, settleStep } from './settle';
import { blockedReason, canReach, type StepNumber } from './steps';
import { useBookingData } from './useBookingData';
import { useBookingDraft } from './useBookingDraft';

const SLOT_GONE = 'That start time is no longer free. Please pick another.';

/** The free times, with the one the customer's own unpaid booking holds. */
function withMine(slots: Slot[], slot: Slot | null, mine: boolean): Slot[] {
  if (!mine || !slot || slots.some((row) => row.fromMinute === slot.fromMinute)) return slots;
  return [...slots, slot].sort((a, b) => a.fromMinute - b.fromMinute);
}

export function useWizard() {
  const router = useRouter();
  const draft = useBookingDraft();
  const chosen = draft.raw;
  const data = useBookingData({ ...chosen, preferredAddressId: chosen.addressId });

  const mine = Boolean(
    useUnpaid({
      serviceId: chosen.serviceId,
      packageId: chosen.packageId,
      addressId: data.addressId,
      sessionDate: chosen.date,
      fromMinute: chosen.slot?.fromMinute ?? -1,
      trainerId: chosen.trainerId,
    }),
  );

  const timesReady = data.openDays !== null && !data.slotsLoading;
  const slot = settleSlot(
    chosen,
    { date: data.date, slots: data.slots, ready: timesReady },
    mine,
  );
  const held = useMemo(() => ({ ...chosen, date: data.date, slot }), [chosen, data.date, slot]);
  const resolved = resolveDraft(held, data);
  const step = settleStep(chosen.step, resolved.draft, {
    packages: data.packagesReady,
    times: timesReady,
  });

  // Set while rendering, so a time that is gone is never shown as chosen.
  if (chosen.slot && !slot) {
    draft.chooseDate(data.date === chosen.date ? chosen.date : '');
    draft.setError(SLOT_GONE);
  }
  if (step !== chosen.step) draft.setStep(step);

  // If the login ends here, this is where the customer comes back to.
  useEffect(() => {
    setReturnPath(() => bookingLink({ ...held, date: held.date || chosen.date, step }));
    return () => setReturnPath(null);
  }, [held, chosen.date, step]);

  // Each step opens at its top. The button that opens it is under the panel,
  // so a phone was left looking at the footer.
  const top = useRef<HTMLDivElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    top.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [step]);

  const go = useCallback(
    (next: StepNumber) => {
      if (!canReach(next, resolved.draft)) return draft.setError(blockedReason(resolved.draft));
      draft.setError(null);
      draft.setStep(next);
    },
    [draft, resolved.draft],
  );

  const toCheckout = useCallback(() => {
    const query = checkoutQuery(held, resolved);
    if (!resolved.complete || !query) return draft.setError(blockedReason(resolved.draft));
    router.push(`/checkout?${query}`);
  }, [held, resolved, draft, router]);

  const onAdded = useCallback(
    (saved: ApiAddress) => {
      data.setAddresses((current) => [...current, saved]);
      draft.chooseAddress(saved.id);
    },
    [data, draft],
  );

  return {
    raw: { ...held, step },
    draft,
    data: { ...data, slots: withMine(data.slots, slot, mine) },
    resolved,
    top,
    go,
    toCheckout,
    onAdded,
  };
}
