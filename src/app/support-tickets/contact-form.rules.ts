// The Contact form's rules, with no React in them. The API checks everything
// again; these give the message before the request.

import type { ApiFailure } from '@/lib/api';
import { normaliseMobile } from '@/lib/auth';
import type { SupportMessageInput } from '@/lib/support';

export interface ContactValues {
  name: string;
  mobile: string;
  email: string;
  topic: string;
  /** A booking of the customer's own, picked from the list. */
  bookingId: string;
  /** A booking ID a visitor typed. */
  bookingRef: string;
  message: string;
  hfCheck: string;
}

export const EMPTY: ContactValues = {
  name: '', mobile: '', email: '', topic: '', bookingId: '', bookingRef: '', message: '', hfCheck: '',
};

export const LIMITS = { name: 120, email: 255, bookingRef: 40, message: 2000 };

/** Top to bottom as drawn, so the first wrong one is the first seen. */
export const FIELDS = ['name', 'mobile', 'email', 'topic', 'booking', 'message'] as const;
export type Field = (typeof FIELDS)[number];
export type Errors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function check(values: ContactValues): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  const mobile = values.mobile.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) errors.name = 'Enter your name';
  else if (name.length < 2) errors.name = 'Name must have at least 2 letters';

  if (!mobile && !email) errors.mobile = 'Enter a mobile number or an email address';
  else if (mobile && !normaliseMobile(mobile)) errors.mobile = 'Enter a valid 10-digit mobile number';

  if (email && !EMAIL.test(email)) errors.email = 'Enter a valid email address';
  if (!values.topic) errors.topic = 'Choose a topic';

  if (!message) errors.message = 'Write your message';
  else if (message.length < 10) errors.message = 'Write at least 10 characters';

  return errors;
}

/** Empty fields are left out: the API reads an absent one as "not given". */
export function toInput(values: ContactValues): SupportMessageInput {
  const mobile = normaliseMobile(values.mobile);
  const email = values.email.trim();
  const bookingRef = values.bookingRef.trim();

  return {
    name: values.name.trim(),
    ...(mobile ? { mobile } : {}),
    ...(email ? { email } : {}),
    topic: values.topic,
    ...(values.bookingId ? { bookingId: values.bookingId } : bookingRef ? { bookingRef } : {}),
    message: values.message.trim(),
    ...(values.hfCheck ? { hfCheck: values.hfCheck } : {}),
  };
}

const REFUSED: Record<Field, string> = {
  name: 'Check your name',
  mobile: 'Enter a valid 10-digit mobile number',
  email: 'Enter a valid email address',
  topic: 'Choose a topic from the list',
  booking: 'Check the booking',
  message: 'Your message must be 10 to 2000 characters',
};

/** The API's `details`: either "email must be …" or `{ field, message }`. */
export function refusedFields(error: ApiFailure): Errors {
  const errors: Errors = {};
  if (!Array.isArray(error.details)) return errors;

  for (const detail of error.details as unknown[]) {
    const own = typeof detail === 'object' && detail !== null
      ? (detail as { field?: unknown; message?: unknown })
      : null;
    const raw = String(own ? own.field : String(detail).split(' ')[0]);
    const field = (raw.startsWith('booking') ? 'booking' : raw) as Field;
    if (FIELDS.includes(field)) errors[field] ??= own ? String(own.message) : REFUSED[field];
  }
  return errors;
}

/** Why nothing was sent, when it is not one field's fault. */
export function failureText(error: ApiFailure): string {
  if (error.status === 429) return 'Too many messages were sent from your connection. Please wait 10 minutes and try again.';
  if (error.code === 'TIMEOUT') return 'This is taking too long, so we cannot tell if your message was received. Please try again.';
  if (error.status === 0) return 'We could not reach HelloFit, so your message was not sent. Please try again in a few minutes.';
  return 'Your message was not sent. Please try again.';
}
