'use client';

// The way back to the booking page, with everything chosen still chosen. A
// bare `/booking` opened an empty first step.

import type { ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { backToBooking } from '../booking/bookingLink';

export function BackToBooking({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const params = useSearchParams();

  return (
    <Link className={className} href={backToBooking(params.toString())}>
      {children}
    </Link>
  );
}
