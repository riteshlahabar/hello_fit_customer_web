'use client';

// Everything the booking wizard reads from the API, in one hook, so the
// wizard itself is tabs and choices rather than five effects.
//
// Four reads, each re-run only when its own inputs move:
//
//   * **once** — services, saved addresses and the profile. The profile also
//     decides whether the customer is signed in at all.
//   * **per service** — the packages sold on it (`GET /packages?serviceId=`).
//     Global packages are not offered: a package with no service row is sold
//     nowhere, and one sold on another service is refused by the API.
//   * **per service + day + address + trainer** — the start times.
//   * **per service + package** — the price, in `useQuote`.

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOpenDates } from './useOpenDates';
import { useQuote } from './useQuote';
import { getServices, type ApiService } from '@/lib/catalog';
import { listPackages, type Package } from '@/lib/packages';
import { getAddresses } from '@/lib/addresses';
import { getSlots, type Slot } from '@/lib/slots';
import { loginFromHere } from '@/lib/after-login';
import { loadProfile, type ApiAddress } from '@/lib/profile';

/** Shared so the memo above has a stable identity when there is no service. */
const EMPTY_PACKAGES: Package[] = [];

export interface Who {
  name: string;
  email: string;
  mobile: string;
}

export function useBookingData(params: {
  serviceId: string;
  packageId: string;
  /** The day clicked; blank means the first open one in `days`. */
  date: string;
  days: string[];
  /**
   * The address the customer picked, if any. Blank falls back to their first
   * saved one **inside this hook**, which is what breaks the cycle: the slot
   * query needs an address, and the address list is one of the things this
   * hook fetches.
   */
  preferredAddressId: string;
  trainerId: string;
}) {
  const router = useRouter();

  const [services, setServices] = useState<ApiService[] | null>(null);
  const [addresses, setAddresses] = useState<ApiAddress[]>([]);
  const [who, setWho] = useState<Who>({ name: '', email: '', mobile: '' });
  const [packs, setPacks] = useState<{ key: string; rows: Package[] } | null>(null);
  const [grid, setGrid] = useState<{ key: string; slots: Slot[]; note: string | null } | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const [live, saved, profile] = await Promise.all([
        getServices(),
        getAddresses(),
        loadProfile(),
      ]);

      if (cancelled) return;

      if (profile.unauthorised) {
        router.replace(loginFromHere());
        return;
      }

      setServices(live);
      setAddresses(saved ?? []);

      if (profile.form) {
        setWho({
          name: [profile.form.firstName, profile.form.lastName].filter(Boolean).join(' '),
          email: profile.form.email,
          mobile: profile.form.mobile,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!params.serviceId) return;

    let cancelled = false;

    void (async () => {
      const rows = await listPackages(params.serviceId);
      if (!cancelled) setPacks({ key: params.serviceId, rows });
    })();

    return () => {
      cancelled = true;
    };
  }, [params.serviceId]);

  // Tagged with the service it answers, like the grid and the quote below.
  const packages = useMemo(
    () => (packs?.key === params.serviceId ? packs.rows : EMPTY_PACKAGES),
    [packs, params.serviceId],
  );

  // One that came back in a link may have been deleted since.
  const known = addresses.some((row) => row.id === params.preferredAddressId);
  const addressId = known ? params.preferredAddressId : (addresses[0]?.id ?? '');

  const packageId = packages.some((row) => row.id === params.packageId) ? params.packageId : '';
  const open = useOpenDates({
    // Waits for the packages, so it is not asked once without one first.
    serviceId: packs?.key === params.serviceId ? params.serviceId : '',
    packageId,
    addressId,
    trainerId: params.trainerId,
  });

  // A day clicked earlier is dropped if the package or address closed it.
  const openDays = open.dates;
  const date = openDays?.includes(params.date)
    ? params.date
    : (params.days.find((day) => openDays?.includes(day)) ?? '');

  const slotKey = `${params.serviceId}|${date}|${addressId}|${params.trainerId}|${packageId}`;
  const canQuerySlots = Boolean(params.serviceId && date && addressId);

  useEffect(() => {
    if (!canQuerySlots) return;

    let cancelled = false;

    void (async () => {
      const result = await getSlots(
        params.serviceId,
        date,
        addressId,
        params.trainerId || undefined,
        packageId || undefined,
      );

      if (!cancelled) {
        setGrid({ key: slotKey, slots: result.slots, note: result.error ?? null });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params.serviceId, date, addressId, params.trainerId, packageId, canQuerySlots, slotKey]);

  const quote = useQuote(params.serviceId, params.packageId);
  const packagesReady = services !== null && packs?.key === params.serviceId;

  // Only the answer to the question being asked counts, so "loading" is derived.
  const showing = grid?.key === slotKey ? grid : null;

  return useMemo(
    () => ({
      services,
      addresses,
      setAddresses,
      who,
      packages,
      packagesReady,
      addressId,
      slots: showing?.slots ?? [],
      slotsNote: open.error ?? showing?.note ?? null,
      openDays,
      date,
      slotsLoading: canQuerySlots && showing === null,
      canQuerySlots,
      quote,
    }),
    [services, addresses, who, packages, packagesReady, addressId, showing, open.error, openDays, date, canQuerySlots, quote],
  );
}
