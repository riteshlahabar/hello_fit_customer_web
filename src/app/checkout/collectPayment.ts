'use client';

// Taking the money for one booking. Only the server's answer counts as paid.
//
// **Three ways it can settle:**
//
//   * **Wallet** — server-side, no gateway round trip.
//   * **The development gateway** — when the server has no `RAZORPAY_*`, its
//     order carries `publicKey: 'dev_key'`, which the real Razorpay sheet
//     rejects. The gateway name is read and the API's own settle route
//     finishes it.
//   * **Razorpay** — confirmed only by `verify`.
//
// Split out of `usePay.ts` under the 200-line rule.

import {
  createOrder,
  devSettle,
  openGateway,
  payFromWallet,
  verifyPayment,
} from '@/lib/payments';
import type { Method } from './PaymentMethods';

export interface Collect {
  bookingId: string;
  method: Method;
  who: { name: string; email: string; mobile: string };
  /** From this booking's first order, when it has had one. */
  publicKey?: string;
  onPublicKey: (key: string) => void;
  onStatus: (text: string) => void;
}

/** Null when paid, otherwise what to tell the customer. */
export async function collectPayment(input: Collect): Promise<string | null> {
  const { bookingId, onStatus } = input;

  if (input.method === 'wallet') {
    onStatus('Paying from your wallet…');
    const result = await payFromWallet(bookingId);
    return result.ok ? null : (result.error ?? 'The wallet payment did not go through.');
  }

  onStatus('Opening secure payment…');
  const { order, error } = await createOrder(bookingId);
  if (!order) return error ?? 'Could not start the payment.';

  if (order.gateway === 'MANUAL') {
    onStatus('Confirming your booking (development gateway)…');
    const settled = await devSettle(bookingId);
    return settled.ok ? null : (settled.error ?? 'The development payment did not go through.');
  }

  // An order that was already open comes back without the key, and the payment
  // sheet cannot open without one.
  const publicKey = order.publicKey || input.publicKey;
  if (!publicKey) return 'Could not open the payment. Please try again in a few minutes.';
  input.onPublicKey(publicKey);

  try {
    const response = await openGateway({ ...order, publicKey }, input.who);
    if (!response) {
      return 'Payment cancelled. Your slot is held for a short while — you can try again.';
    }

    onStatus('Confirming your payment…');
    const verified = await verifyPayment({
      bookingId,
      gatewayOrderId: response.razorpay_order_id,
      gatewayPaymentId: response.razorpay_payment_id,
      signature: response.razorpay_signature,
      // Keyed on the gateway payment, so a retried verify cannot settle twice.
      idempotencyKey: `web-${response.razorpay_payment_id}`,
    });

    return verified.ok
      ? null
      : (verified.error ??
          'We could not confirm the payment. If money has left your account it will be reconciled — check My Bookings shortly.');
  } catch (cause) {
    return cause instanceof Error ? cause.message : 'The payment gateway could not be reached.';
  }
}
