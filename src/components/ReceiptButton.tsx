'use client';

// One booking's PDF receipt, as a button: "Download" on Billing and "View
// receipt" on My Bookings. Show it only for a booking that has an invoice.

import { useState } from 'react';
import { downloadReceipt, viewReceipt } from '@/lib/receipt';
import { useToast } from './Toast';

interface Props {
  bookingId: string;
  className: string;
  action: 'download' | 'view';
  /** For a screen reader, where the visible word repeats on every row. */
  label?: string;
  children: React.ReactNode;
}

export function ReceiptButton({ bookingId, className, action, label, children }: Props) {
  const showToast = useToast();
  const [busy, setBusy] = useState(false);

  const open = async () => {
    setBusy(true);
    const message = await (action === 'view' ? viewReceipt : downloadReceipt)(bookingId);
    setBusy(false);
    if (message) showToast(message);
  };

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-busy={busy}
      disabled={busy}
      onClick={() => void open()}
    >
      {children}
    </button>
  );
}
