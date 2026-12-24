// Customer support (PDF 3.11): the contact details an admin configures, and
// the Contact page's message.

import { apiGet, apiSend, type ApiFailure } from './api';

export interface SupportContact {
  phone: string | null;
  email: string | null;
  hours: string | null;
}

/**
 * `GET /support/contact`, for the server render. Null when the API cannot be
 * reached: the page then says so, and never shows a made-up number.
 */
export const getSupportContact = () =>
  apiGet<SupportContact>('/support/contact', { revalidate: 60 });

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** The design's list, without Membership. The values are the API's. */
export const SUPPORT_TOPICS = [
  { value: 'BOOKING', label: 'Booking & scheduling' },
  { value: 'PAYMENT', label: 'Payment & billing' },
  { value: 'REFUND', label: 'Refund or cancellation' },
  { value: 'TRAINER', label: 'Trainer experience' },
  { value: 'ACCOUNT', label: 'Account & login' },
  { value: 'TECHNICAL', label: 'Technical issue' },
  { value: 'OTHER', label: 'Other' },
];

export interface SupportMessageInput {
  name: string;
  mobile?: string;
  email?: string;
  topic: string;
  /** One of the signed-in customer's own bookings. */
  bookingId?: string;
  /** What a visitor typed. */
  bookingRef?: string;
  message: string;
  /** The hidden field: a person leaves it empty. */
  hfCheck?: string;
}

export type SendOutcome = { ok: true; number: string } | { ok: false; error: ApiFailure };

/** The token goes along only with a booking, which is all it is needed for. */
export async function sendSupportMessage(
  input: SupportMessageInput,
  token: string | null,
): Promise<SendOutcome> {
  const result = await apiSend<{ number: string }>(
    '/support/messages',
    'POST',
    input,
    input.bookingId && token ? token : undefined,
  );
  return result.ok
    ? { ok: true, number: result.data.number }
    : { ok: false, error: result.error };
}
