'use client';

// `sessionStorage` rows that belong to one customer.
//
// A row outlives an expired login, so the customer finds their booking again
// after signing in. It carries their id and is handed out only while that same
// customer is signed in, so nobody else on the browser can read it.

import { useSyncExternalStore } from 'react';
import { signedInOwner } from './session-owner';

/** Used when the browser blocks storage, so the flow still works in the page. */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

/** The row is `<owner>|<value>`. */
function split(row: string): { owner: string; value: string } {
  const at = row.indexOf('|');
  return { owner: row.slice(0, Math.max(at, 0)), value: row.slice(at + 1) };
}

/** Null when there is no row, or it is another customer's. */
export function readOwned(key: string): string | null {
  const row = read(key);
  if (!row) return null;
  const { owner, value } = split(row);
  return owner && owner === signedInOwner() ? value : null;
}

/** Keeps nothing when nobody is signed in: it would belong to no one. */
export function writeOwned(key: string, value: string): void {
  const owner = signedInOwner();
  if (!owner) return;
  const row = `${owner}|${value}`;
  memory.set(key, row);
  try {
    sessionStorage.setItem(key, row);
  } catch {
    /* held in memory */
  }
  listeners.forEach((tell) => tell());
}

export function removeOwned(key: string): void {
  memory.delete(key);
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* nothing stored */
  }
  listeners.forEach((tell) => tell());
}

/** Deletes the row unless it belongs to `owner`. */
export function keepOnlyFor(owner: string | null, key: string): void {
  const row = read(key);
  if (row && split(row).owner !== owner) removeOwned(key);
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};

/** The customer's own row. Undefined = still rendering on the server. */
export function useOwned(key: string): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => readOwned(key),
    () => undefined,
  );
}
