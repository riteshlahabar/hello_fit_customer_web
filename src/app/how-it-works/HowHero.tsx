import Link from 'next/link';

/**
 * The hero and the sand-coloured intro band under it.
 *
 * "Find your HelloFit" goes to `/find-a-trainer`; the design pointed every call to
 * action at the deployed homepage by absolute URL, which would have taken the visitor
 * out of the app and back to the top of the site.
 */
export function HowHero() {
  return (
    <>
      <section className="hero" id="how">
        <div className="wrap">
          <div className="eyebrow">Simple from the start</div>
          <h1>
            Your next step
            <br />
            is a few <span>clicks</span> away.
          </h1>
          <p className="hero-copy">
            Finding fitness support should feel easy. HelloFit is designed to help you go
            from exploring to booking with clarity — so you can spend less time searching
            and more time moving.
          </p>
          <div className="hero-bottom">
            <Link className="btn" href="/find-a-trainer">
              Find your HelloFit ↗
            </Link>
            <a className="btn outline" href="#steps">
              See how it works
            </a>
            <span className="hero-note">Your time, Your Place.</span>
          </div>
        </div>
      </section>

      <section className="intro">
        <div className="wrap intro-grid">
          <div>
            <div className="eyebrow">A simple way to begin</div>
            <h2>
              Fitness that fits
              <br />
              <span>your routine.</span>
            </h2>
            <p>
              Explore fitness categories, find a professional who understands your goals,
              and book a session that works with your schedule. Your journey starts with a
              few simple choices.
            </p>
          </div>

          <div className="side-note">
            <div className="side-icon">✦</div>
            <div>
              <strong>Made around your choices</strong>
              <p>
                Compare profiles, services, prices, and availability to make a choice that
                feels right for you.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
