'use client';

// Which trainers the signed-in customer has saved, shared by every heart on
// the page. One read of `/favourites/ids` however many hearts are drawn, and
// one answer, so two hearts for the same trainer cannot disagree.
//
// Module state with subscribers, like `identity.ts`. It is dropped when the
// last heart leaves the screen, so the next customer to sign in on this
// browser never sees the previous one's hearts.

import { useCallback, useSyncExternalStore } from 'react';
import { savedIds, toggleSaved } from './favourites';

/** Null until read, and after a read that failed. */
let ids: ReadonlySet<string> | null = null;
/** Taps the API has not answered yet. They win over `ids`. */
const pending = new Map<string, boolean>();
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

const publish = () => listeners.forEach((fn) => fn());

async function load() {
  const read = await savedIds();
  if (read) ids = new Set(read);
  publish();
}

function ensureLoaded(): Promise<void> {
  if (ids) return Promise.resolve();
  inFlight ??= load().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

function listen(onChange: () => void) {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
    // Deferred: moving between two pages with hearts empties the set for a
    // moment, and that must not blank them.
    setTimeout(() => {
      if (listeners.size === 0) ids = null;
    }, 0);
  };
}

function subscribe(onChange: () => void) {
  const stop = listen(onChange);
  void ensureLoaded();
  return stop;
}

/**
 * The Saved Trainers page already holds the list, so it is not read twice.
 * Kept until the returned function is called, because a filter there can take
 * every heart off the screen and bring them back.
 */
export function seedSaved(saved: string[]): () => void {
  ids = new Set(saved);
  publish();
  return listen(() => {});
}

/** Saves or un-saves. False when the API refused, and the heart goes back. */
export async function setSaved(id: string, wanted: boolean): Promise<boolean> {
  pending.set(id, wanted);
  publish();

  // An older read landing after this write would undo it on screen.
  await ensureLoaded();
  const done = (await toggleSaved(id, !wanted)) !== null;

  if (done && ids) {
    const next = new Set(ids);
    if (wanted) next.add(id);
    else next.delete(id);
    ids = next;
  }
  pending.delete(id);
  publish();

  // The first read failed but the API is back, so fill the other hearts too.
  if (done && !ids) void ensureLoaded();
  return done;
}

const never = () => false;

/** `saved` is false on the server and until the read answers. */
export function useSaved(id: string): { saved: boolean; busy: boolean } {
  const saved = useSyncExternalStore(
    subscribe,
    useCallback(() => pending.get(id) ?? ids?.has(id) ?? false, [id]),
    never,
  );
  const busy = useSyncExternalStore(
    subscribe,
    useCallback(() => pending.has(id), [id]),
    never,
  );

  return { saved, busy };
}
