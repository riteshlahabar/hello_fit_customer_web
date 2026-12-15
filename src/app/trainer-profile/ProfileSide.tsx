// The profile's right-hand column — trainer information.
//
// The "Areas served" card and its "Book a Session" button were removed
// (client, 15-12-2026). The design had invented sample availability there.

import Link from 'next/link';
import type { ProviderProfile } from '@/lib/provider-profile';

export function ProfileSide({
  provider,
  listHref,
}: {
  provider: ProviderProfile;
  listHref: string;
}) {
  const cities = [
    ...new Set(
      provider.areas
        .map((area) => area.city?.name)
        .filter((name): name is string => Boolean(name)),
    ),
  ];

  return (
    <aside className="side-column">
      <section className="side-card">
        <h3>Trainer information</h3>

        {cities.length ? (
          <div className="info-line">
            <span className="info-icon">⌖</span>
            <div>
              <strong>Based in</strong>
              <small>{cities.join(' · ')}</small>
            </div>
          </div>
        ) : null}

        {provider.experienceYears ? (
          <div className="info-line">
            <span className="info-icon">◷</span>
            <div>
              <strong>Experience</strong>
              <small>{provider.experienceYears}+ years</small>
            </div>
          </div>
        ) : null}

        {provider.specialisations.length ? (
          <div className="info-line">
            <span className="info-icon">✳</span>
            <div>
              <strong>Specialties</strong>
              <small>{provider.specialisations.join(' · ')}</small>
            </div>
          </div>
        ) : null}

        {provider.languages.length ? (
          <div className="info-line">
            <span className="info-icon">✦</span>
            <div>
              <strong>Languages</strong>
              <small>{provider.languages.join(' · ')}</small>
            </div>
          </div>
        ) : null}
      </section>

      <div className="tip">
        <h3>
          Your journey,
          <br />
          your pace.
        </h3>
        <p>
          Choose a service, review the session details and continue when you’re
          ready.
        </p>
        <Link href={listHref}>← Back to all trainers</Link>
      </div>
    </aside>
  );
}
