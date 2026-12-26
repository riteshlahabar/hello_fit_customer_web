// The category-first booking flow (client, 15-12-2026): category -> health
// questions -> service -> package -> trainer -> booking -> checkout.
//
// `?category=` is what marks a page as being inside that flow. It is carried
// from `/packages` to `/booking-confirmed`, and only a page that has it reads
// the customer's answers. The answers themselves are never in a URL — see
// `booking-answers.ts`.
//
// Plain module, no `'use client'`: server pages build these links too.

/** `&category=<id>`, or nothing when the visitor came another way. */
export const categoryParam = (categoryId?: string): string =>
  categoryId ? `&category=${encodeURIComponent(categoryId)}` : '';

/**
 * Marks a booking whose trainer was chosen before its service. Both kinds
 * carry the same trainer and service, but only this one takes the trainer
 * back to the packages page: the other chose the service first, and is still
 * free to pick anyone who teaches it.
 */
export const trainerFirstParam = (first: boolean): string => (first ? '&first=trainer' : '');

/**
 * The packages page, on a category and optionally one of its services.
 * `trainerId` is a trainer chosen before the service: the page then offers
 * what that trainer teaches, and hands the trainer on to the booking.
 */
export function packagesHref(
  categoryId?: string,
  serviceSlug?: string,
  trainerId?: string,
): string {
  const params = new URLSearchParams();
  if (categoryId) params.set('category', categoryId);
  if (serviceSlug) params.set('service', serviceSlug);
  if (trainerId) params.set('trainer', trainerId);

  const query = params.toString();
  return query ? `/packages?${query}` : '/packages';
}

/** A booking's confirmation, with the category its health questions need. */
export const confirmedHref = (bookingId: string, categoryId?: string): string =>
  `/booking-confirmed?booking=${bookingId}${categoryParam(categoryId)}`;

/** The login page, set to bring the customer back to `path` afterwards. */
export const loginHref = (path: string): string =>
  `/login?next=${encodeURIComponent(path)}`;

/** The pages with a heart on them, which asks for a sign-in, and the booking. */
const RETURN_PAGES = [
  '/',
  '/find-a-trainer',
  '/trainer-profile',
  '/saved-trainers',
  '/booking',
  '/checkout',
];

/**
 * Where a finished sign-in goes. Only the packages page and the pages above
 * are accepted, by their exact path: `next` is text anyone can put in a link,
 * and sending a customer wherever it says would make our login page an open
 * redirect.
 */
export function afterLoginPath(search: string): string {
  const next = new URLSearchParams(search).get('next') ?? '';
  const known = next.startsWith('/packages?') || RETURN_PAGES.includes(next.split('?')[0]);
  return known ? next : '/dashboard';
}
