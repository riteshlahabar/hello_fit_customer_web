'use client';

// The live Reviews & Ratings page (PDF §5.10). Everything here was sample
// content in the demo: the 4.9 / 128-review scorecard, four named trainers in
// the selects, and a review list its script generated.
//
// This file reads the data; the form and the list keep their own choices.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadReviews } from '@/lib/reviews';
import type { Criterion, MyReview, PendingSession } from '@/lib/reviews';
import { ReviewForm } from './ReviewForm';
import { ReviewList } from './ReviewList';
import { ReviewScorecard } from './ReviewScorecard';

export function ReviewsBoard() {
  const router = useRouter();
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [pending, setPending] = useState<PendingSession[]>([]);
  const [mine, setMine] = useState<MyReview[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh(first = false) {
    const result = await loadReviews();

    if (result.unauthorised) {
      router.replace('/login');
      return;
    }

    setError(result.error ?? null);
    setCriteria(result.criteria);
    setPending(result.pending);
    setMine(result.mine);
    if (first) setReady(true);
  }

  useEffect(() => {
    // Wrapped rather than called directly: `refresh` reads `loadReviews`
    // first, so every setState inside it lands after an await — which is what
    // keeps this out of the synchronous-setState-in-effect trap.
    const run = async () => {
      await refresh(true);
    };

    void run();
    // `refresh` closes over nothing that changes between renders but the
    // router, which is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <section className="overview">
        <ReviewScorecard mine={mine} />
        <ReviewForm criteria={criteria} pending={pending} ready={ready} onSent={refresh} />
      </section>

      <ReviewList mine={mine} ready={ready} error={error} />
    </>
  );
}
