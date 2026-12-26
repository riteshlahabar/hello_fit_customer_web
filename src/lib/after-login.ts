'use client';

// Coming back from the login page to the booking the customer was making.

import { afterLoginPath, loginHref } from './category-flow';
import { lastOwner, signedInOwner } from './session-owner';

/** The login page, set to return to the page now open. */
export const loginFromHere = (): string =>
  loginHref(window.location.pathname + window.location.search);

/** What to book, as opposed to one customer's own address, time and note. */
const SHARED = ['trainer', 'service', 'package', 'category', 'first'];

/**
 * Where this sign-in goes. A booking opens as it was only for the customer who
 * left it. Anyone else gets its first step: the link holds the first one's
 * address and their note to the trainer, which can be about their health.
 */
export function nextAfterLogin(search: string): string {
  const next = afterLoginPath(search);
  const [path, query] = next.split('?');
  if (path !== '/booking' && path !== '/checkout') return next;

  const owner = signedInOwner();
  if (owner && owner === lastOwner()) return next;

  const all = new URLSearchParams(query);
  const kept = new URLSearchParams();
  for (const name of SHARED) {
    const value = all.get(name);
    if (value) kept.set(name, value);
  }
  return kept.size ? `/booking?${kept}` : '/booking';
}
