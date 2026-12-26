'use client';

// The category's services that the health answers allow, as radio cards —
// the same choice the customer app offers at this point.

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { HeldAnswers } from '@/lib/booking-answers';
import type { ApiService } from '@/lib/catalog';
import { packagesHref } from '@/lib/category-flow';
import { matchServices } from '@/lib/service-match';
import { rupees } from './package-card.text';

export function ServiceChoices({
  categoryId,
  categoryName,
  services,
  pickedSlug,
  trainer,
  held,
  onEditAnswers,
  children,
}: {
  categoryId: string;
  categoryName: string;
  services: ApiService[];
  pickedSlug?: string;
  /** Chosen before the service, from their profile. */
  trainer?: { id: string; name: string };
  held: HeldAnswers;
  onEditAnswers: () => void;
  children?: ReactNode;
}) {
  const [matched, setMatched] = useState<ApiService[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const rows = await matchServices(services, held, trainer);
      if (!cancelled) setMatched(rows);
    })();

    return () => {
      cancelled = true;
    };
  }, [services, held, trainer]);

  if (!matched) return <p className="trial-note">Finding services that suit you…</p>;

  const editAnswers = held.answers.length ? (
    <button className="hfq-plain" type="button" onClick={onEditAnswers}>
      Change my answers
    </button>
  ) : null;

  if (matched.length === 0) {
    return (
      <section className="hfq-panel">
        <h3>No matching service</h3>
        <p className="hfq-note">
          {services.length === 0
            ? `${categoryName} has no services yet.`
            : `No ${categoryName} service matches your answers right now.`}{' '}
          You can pick another category above.
        </p>
        {trainer ? (
          <p className="hfq-note">
            This list is only for {trainer.name}.{' '}
            <Link href={packagesHref(categoryId)}>
              <u>See services with other trainers</u>
            </Link>
          </p>
        ) : null}
        {services.length === 0 ? null : editAnswers}
      </section>
    );
  }

  const picked = matched.some((service) => service.slug === pickedSlug);

  return (
    <>
      <section className="hfq-panel">
        <h3>Choose your service</h3>
        <p className="hfq-note">
          {held.tiers === null
            ? `Services in ${categoryName}.`
            : `${categoryName} services that suit your answers.`}
        </p>

        <div className="service-choices" role="group" aria-label="Choose your service">
          {matched.map((service) => {
            const selected = service.slug === pickedSlug;
            return (
              <Link
                key={service.id}
                className={selected ? 'service-choice selected' : 'service-choice'}
                aria-current={selected ? 'true' : undefined}
                href={packagesHref(categoryId, service.slug, trainer?.id)}
                scroll={false}
              >
                <strong>{service.name}</strong>
                <small>
                  {`${service.durationMin} minutes per session · ${rupees(Number(service.basePrice))} session rate`}
                </small>
              </Link>
            );
          })}
        </div>

        {editAnswers}
      </section>

      {picked ? children : (
        <p className="pick-first">
          Choose a service above — packages and pricing appear once you do.
        </p>
      )}
    </>
  );
}
