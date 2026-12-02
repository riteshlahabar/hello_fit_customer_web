// The home hero, drawn from the record the admin panel edits (PDF 6.11,
// client 02-12-2026). Until then every line of this was a literal in
// `page.tsx`.
//
// A server component with no state: the banner is fetched once per render on
// the Next.js server, which is what keeps the wording in the HTML a crawler
// sees.
//
// The search panel is **not** here. It stays in `page.tsx` beside this,
// unchanged and not editable — it is driven by the live categories and
// services, and the client asked for it to stay as it is.

import Image from 'next/image';
import Link from 'next/link';
import { heroAvatars, type HomeBanner } from '@/data/home';

/** An in-page anchor is an `<a>`; a route is a `next/link`. */
const HeroButton = ({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) =>
  href.startsWith('#') ? (
    <a className={className} href={href}>
      {children}
    </a>
  ) : (
    <Link className={className} href={href}>
      {children}
    </Link>
  );

export function HeroBanner({ banner }: { banner: HomeBanner }) {
  const stars = Math.min(5, Math.max(0, banner.reviewStars));

  return (
    <>
      {/* With no uploaded image this div keeps the photograph `site.css`
          has always carried; an upload overrides just the picture, never the
          crop or the overlay. */}
      <div
        className="hero-banner-image"
        aria-hidden="true"
        style={
          banner.imageUrl
            ? { backgroundImage: `url(${banner.imageUrl})` }
            : undefined
        }
      />
      <div className="hero-banner-overlay" />

      <div className="container hero-banner-content">
        <div className="hero-copy-wrap">
          <div className="eyebrow">{banner.subTitle}</div>
          <h1>
            {banner.titleLine1}
            {banner.titleLine2 ? (
              <>
                <br />
                {banner.titleLine2}
              </>
            ) : null}
            {banner.titleHighlight ? (
              <>
                <br />
                <em>{banner.titleHighlight}</em>
              </>
            ) : null}
          </h1>
          <p className="hero-copy">{banner.description}</p>

          <div className="hero-buttons">
            <HeroButton className="btn btn-primary" href={banner.primaryHref}>
              {banner.primaryLabel} <span>↗</span>
            </HeroButton>
            {banner.secondaryLabel && banner.secondaryHref ? (
              <HeroButton className="btn btn-light" href={banner.secondaryHref}>
                <span>▶</span> {banner.secondaryLabel}
              </HeroButton>
            ) : null}
          </div>

          {banner.reviewText ? (
            <div className="micro-proof">
              <div className="avatar-stack">
                {heroAvatars.map((src) => (
                  <Image key={src} src={src} alt="" width={30} height={30} />
                ))}
              </div>
              <div>
                <div className="stars">{'★'.repeat(stars)}</div>
                <span>{banner.reviewText}</span>
              </div>
            </div>
          ) : null}
        </div>

        {banner.sideTitleLine1 ? (
          <div className="hero-banner-side-note">
            <span className="banner-kicker">{banner.sideSubTitle}</span>
            <strong>
              {banner.sideTitleLine1}
              {banner.sideTitleLine2 ? (
                <>
                  <br />
                  {banner.sideTitleLine2}
                </>
              ) : null}
            </strong>
            <span>{banner.sideDescription}</span>
          </div>
        ) : null}
      </div>
    </>
  );
}
