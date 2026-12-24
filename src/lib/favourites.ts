// Saved trainers — client instruction, 13 Nov 2026; not in the v3 PDF.
//
// The heart on a result card has existed since the design arrived and only
// raised a toast saying favourites were not available. These are the calls it
// now makes.
//
// **The saved list is filtered by the same visibility rule as the search.** A
// provider who has been suspended, whose KYC lapsed, or whose last offering
// was unapproved drops off this page — the API decides that, not the page, and
// the saved row survives so reinstating them restores the list.

import { apiGetResult, apiSend } from './api';
import { tokenStore } from './auth';
import type { ProviderCard } from './providers';

export interface SavedTrainer extends ProviderCard {
  savedAt: string;
}

/** Signed out and failed are two different things to tell the customer. */
export type SavedList =
  | { state: 'ready'; rows: SavedTrainer[] }
  | { state: 'signed-out' }
  | { state: 'failed' };

export async function listSaved(): Promise<SavedList> {
  const token = tokenStore.access;
  if (!token) return { state: 'signed-out' };

  const result = await apiGetResult<SavedTrainer[]>('/favourites', {
    token,
    revalidate: 0,
  });

  return result.ok
    ? { state: 'ready', rows: result.data ?? [] }
    : { state: 'failed' };
}

/** The ids, for `saved-store.ts` to fill the hearts. Null when the read failed. */
export async function savedIds(): Promise<string[] | null> {
  const token = tokenStore.access;
  if (!token) return [];

  const result = await apiGetResult<string[]>('/favourites/ids', {
    token,
    revalidate: 0,
  });

  return result.ok ? (result.data ?? []) : null;
}

/** How many are saved, or null when the read failed: "0" would be a claim. */
export async function savedCount(): Promise<number | null> {
  const token = tokenStore.access;
  if (!token) return null;

  const result = await apiGetResult<string[]>('/favourites/ids', { token, revalidate: 0 });

  return result.ok ? (result.data ?? []).length : null;
}

/**
 * Toggle. Returns the new state, or `null` when the call failed so the caller
 * can put the heart back rather than lie about what was saved.
 */
export async function toggleSaved(
  instructorId: string,
  saved: boolean,
): Promise<boolean | null> {
  const token = tokenStore.access;
  if (!token) return null;

  const result = await apiSend<{ saved: boolean }>(
    `/favourites/${instructorId}`,
    saved ? 'DELETE' : 'POST',
    saved ? undefined : {},
    token,
  );

  return result.ok ? !saved : null;
}
