// The booking as a link: every choice made so far, and the step it is on.
//
// Two ways back use it. Checkout's "Back to booking" hands over the query it
// was opened with, and an expired login returns here through `/login`. Until
// 26-12-2026 both opened an empty step 1.
//
// Checkout reads the same names, so the two queries are one shape.

import type { Slot } from '@/lib/slots';
import type { StepNumber } from './steps';

export interface LinkedChoices {
  trainerId: string;
  /** The trainer was chosen before the service (`trainerFirstParam`). */
  trainerFirst: boolean;
  serviceId: string;
  packageId: string;
  categoryId: string;
  addressId: string;
  notes: string;
  date: string;
  slot: Slot | null;
  step: StepNumber;
}

/** Minutes from midnight, or null for anything a link should not hold. */
function minute(value: string | null): number | null {
  if (!value || !/^\d{1,4}$/.test(value)) return null;
  const read = Number(value);
  return read <= 24 * 60 ? read : null;
}

function slotOf(query: URLSearchParams): Slot | null {
  const fromMinute = minute(query.get('from'));
  const toMinute = minute(query.get('to'));
  if (fromMinute === null || toMinute === null || toMinute <= fromMinute) return null;

  // Only the minutes are used. `settle.ts` swaps in the API's own row.
  return { fromMinute, toMinute, fromTime: '', toTime: '', availableInstructors: 0 };
}

export function readBookingLink(query: URLSearchParams): LinkedChoices {
  const date = query.get('date') ?? '';
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
  const step = Number(query.get('step'));

  return {
    trainerId: query.get('trainer') ?? '',
    trainerFirst: query.get('first') === 'trainer',
    serviceId: query.get('service') ?? '',
    packageId: query.get('package') ?? '',
    categoryId: query.get('category') ?? '',
    addressId: query.get('address') ?? '',
    notes: query.get('notes') ?? '',
    date: day,
    slot: day ? slotOf(query) : null,
    step: step === 2 || step === 3 || step === 4 ? step : 1,
  };
}

export function bookingLink(choices: LinkedChoices): string {
  const query = new URLSearchParams();
  const set = (name: string, value: string) => {
    if (value) query.set(name, value);
  };

  set('trainer', choices.trainerId);
  set('first', choices.trainerFirst ? 'trainer' : '');
  set('service', choices.serviceId);
  set('package', choices.packageId);
  set('category', choices.categoryId);
  set('address', choices.addressId);
  set('date', choices.date);
  if (choices.date && choices.slot) {
    set('from', String(choices.slot.fromMinute));
    set('to', String(choices.slot.toMinute));
  }
  set('notes', choices.notes.trim());
  if (choices.step > 1) set('step', String(choices.step));

  return query.size ? `/booking?${query}` : '/booking';
}

/** Checkout's own query, opened at the review step. */
export function backToBooking(checkoutQuery: string): string {
  const query = new URLSearchParams(checkoutQuery);
  if (!query.get('service')) return '/booking';
  query.set('step', '4');
  return `/booking?${query}`;
}
