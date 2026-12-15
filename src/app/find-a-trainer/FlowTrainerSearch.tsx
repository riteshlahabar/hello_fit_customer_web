'use client';

// Find a Trainer inside the category flow: the list is narrowed to trainers
// the customer's health answers allow.
//
// The answers are in `sessionStorage`, so the server cannot run this search.
// It is sent no rows at all rather than an unfiltered page — a trainer the
// answers rule out must not be clickable even for a moment.

import { useEffect, type ComponentProps } from 'react';
import { useRouter } from 'next/navigation';
import { TrainerSearch } from '@/components/trainers/TrainerSearch';
import { useHeldAnswers } from '@/lib/booking-answers';
import { packagesHref } from '@/lib/category-flow';

export function FlowTrainerSearch({
  categoryId,
  ...search
}: ComponentProps<typeof TrainerSearch> & { categoryId: string }) {
  const router = useRouter();
  const held = useHeldAnswers(categoryId);

  // A link opened in a new tab has no answers with it, so ask again.
  useEffect(() => {
    if (held === null) router.replace(packagesHref(categoryId));
  }, [held, router, categoryId]);

  if (!held) return <p className="hint">Checking your answers…</p>;

  return (
    <TrainerSearch
      {...search}
      initialFilters={{ ...search.initialFilters, questionIds: held.restrictIds }}
      fetchFirst
    />
  );
}
