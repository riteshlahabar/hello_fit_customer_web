// The editable content the admin panel publishes — today, the home banner
// (PDF 6.11 Content Management, client 02-12-2026).
//
// Same stance as `catalog.ts`: the API supplies the wording, and the static
// copy in `src/data/home.ts` is what the page falls back to. A content API
// that is down must not blank the home page of a marketplace.

import { apiGet } from './api';
import { homeBanner as fallback, type HomeBanner } from '@/data/home';

/**
 * 60 seconds, not the 300 the catalog uses.
 *
 * An administrator editing the banner expects to refresh the site and see it.
 * Five minutes of staring at the old wording reads as a bug, and a line of
 * text is a far cheaper revalidation than the category grid's joins.
 */
const REVALIDATE = 60;

/**
 * The banner, or the built-in copy if the API cannot be reached or the
 * administrator has switched the banner off.
 *
 * `isActive` is honoured here rather than in the page so there is one answer
 * to "what does the hero say" and the page has no branch of its own.
 */
export async function getHomeBanner(): Promise<HomeBanner> {
  const live = await apiGet<HomeBanner>('/content/home-banner', {
    revalidate: REVALIDATE,
  });

  if (!live || live.isActive === false) return fallback;

  // Spread over the fallback so a field the API ever stops sending still has
  // a value: a hero with an empty headline is worse than a stale one.
  return { ...fallback, ...live };
}
