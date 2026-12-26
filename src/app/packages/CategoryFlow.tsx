'use client';

// What follows the category: sign in, the health questions, then the
// services the answers allow. The package cards are the server's and arrive
// as `children`; they show only under a service the answers allow.

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { isSignedIn } from '@/lib/auth';
import { useHeldAnswers } from '@/lib/booking-answers';
import type { ApiService } from '@/lib/catalog';
import { loginHref, packagesHref } from '@/lib/category-flow';
import { BeforeTrainerStep } from './BeforeTrainerStep';
import { ServiceChoices } from './ServiceChoices';

export function CategoryFlow({
  categoryId,
  categoryName,
  services,
  pickedSlug,
  trainer,
  children,
}: {
  categoryId: string;
  categoryName: string;
  /** Every service of the category, before the answers narrow them. */
  services: ApiService[];
  pickedSlug?: string;
  /** Chosen before the service, from their profile. */
  trainer?: { id: string; name: string };
  children?: ReactNode;
}) {
  const router = useRouter();
  const held = useHeldAnswers(categoryId);
  const [editing, setEditing] = useState(false);
  const trainerId = trainer?.id;

  // The questions are for signed-in customers only, and the token is in
  // `localStorage`, so this cannot be decided on the server.
  useEffect(() => {
    if (!isSignedIn()) {
      router.replace(loginHref(packagesHref(categoryId, pickedSlug, trainerId)));
    }
  }, [router, categoryId, pickedSlug, trainerId]);

  if (held === undefined) return <p className="trial-note">Loading…</p>;

  if (held === null || editing) {
    return (
      <BeforeTrainerStep
        categoryId={categoryId}
        categoryName={categoryName}
        held={held}
        onCancel={editing ? () => setEditing(false) : undefined}
        onDone={() => {
          setEditing(false);
          // New answers may not allow the service picked under the old ones.
          if (editing && pickedSlug) {
            router.push(packagesHref(categoryId, undefined, trainerId), { scroll: false });
          }
        }}
      />
    );
  }

  return (
    <ServiceChoices
      categoryId={categoryId}
      categoryName={categoryName}
      services={services}
      pickedSlug={pickedSlug}
      trainer={trainer}
      held={held}
      onEditAnswers={() => setEditing(true)}
    >
      {children}
    </ServiceChoices>
  );
}
