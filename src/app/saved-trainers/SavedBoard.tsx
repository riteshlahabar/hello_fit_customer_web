'use client';

// Loads the saved trainers and holds what the page does with them: the dark
// figures panel, the search row, the tabs and the grid all read one list, so
// un-saving a trainer changes every one of them at once.
//
// Client-side because the access token lives in `localStorage` — the server
// cannot know who is asking, which is why every token-gated page on this site
// fetches on mount.
//
// Signed out is a **state, not an error**. The page says so and offers a log
// in, rather than redirecting someone who may have arrived from the footer.

import { useEffect, useState } from 'react';
import { listSaved, type SavedList as SavedResult } from '@/lib/favourites';
import { loginHref } from '@/lib/category-flow';
import { seedSaved } from '@/lib/saved-store';
import { SavedEmpty } from './SavedEmpty';
import { SavedResults } from './SavedResults';
import { SavedSummary } from './SavedSummary';

export function SavedBoard() {
  const [result, setResult] = useState<SavedResult | null>(null);
  /** Goes up to read again after a failure. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let release: (() => void) | null = null;

    void (async () => {
      const saved = await listSaved();
      if (cancelled) return;

      if (saved.state === 'ready') release = seedSaved(saved.rows.map((row) => row.id));
      setResult(saved);
    })();

    return () => {
      cancelled = true;
      release?.();
    };
  }, [attempt]);

  if (result === null) return <SavedEmpty title="Loading your saved trainers…" />;

  if (result.state === 'signed-out') {
    return (
      <SavedEmpty
        title="Sign in to see your saved trainers"
        text="Your shortlist is kept with your account."
        action={{ label: 'Log in', href: loginHref('/saved-trainers') }}
      />
    );
  }

  if (result.state === 'failed') {
    return (
      <SavedEmpty
        title="We could not load your saved trainers"
        text="Your shortlist is safe. Please try again in a moment."
        action={{
          label: 'Try again',
          onClick: () => {
            setResult(null);
            setAttempt((current) => current + 1);
          },
        }}
      />
    );
  }

  const { rows } = result;
  const remove = (id: string) =>
    setResult((current) =>
      current?.state === 'ready'
        ? { state: 'ready', rows: current.rows.filter((row) => row.id !== id) }
        : current,
    );

  return (
    <>
      <SavedSummary rows={rows} />
      {rows.length === 0 ? (
        <SavedEmpty
          title="Your shortlist is waiting"
          text="Tap the heart on a trainer and they will appear here."
          action={{ label: 'Find your trainer', href: '/find-a-trainer' }}
        />
      ) : (
        <SavedResults rows={rows} onRemoved={remove} />
      )}
    </>
  );
}
