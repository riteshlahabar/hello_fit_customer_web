'use client';

import { useEffect, useState } from 'react';
import type { Booking } from '@/data/bookings';
import { isSignedIn } from '@/lib/auth';
import { getMyBookings } from '@/lib/bookings';
import { loadProfile } from '@/lib/profile';

export interface MyDetails {
  name: string;
  mobile: string;
  email: string;
  /** Null when the list could not be read: the ID is then typed instead. */
  bookings: Booking[] | null;
}

/** The signed-in customer, null for a visitor, undefined until it is known. */
export function useMyDetails(): MyDetails | null | undefined {
  const [details, setDetails] = useState<MyDetails | null>();

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const [profile, mine] = isSignedIn()
        ? await Promise.all([loadProfile(), getMyBookings()])
        : [null, null];
      if (cancelled) return;

      const form = profile?.form;
      setDetails(
        form
          ? {
              name: [form.firstName, form.lastName].filter(Boolean).join(' '),
              mobile: form.mobile,
              email: form.email,
              bookings: mine && !mine.error && !mine.unauthorised ? mine.bookings : null,
            }
          : null,
      );
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return details;
}
