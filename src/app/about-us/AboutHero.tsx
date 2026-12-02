import Image from 'next/image';

/**
 * The design's hero and the orange tagline band under it.
 *
 * The hero logo is `/hellofit-logo.png`, the file the header and footer already use.
 * The design inlined it as a base64 data URI — three copies of the same PNG in one
 * HTML file — which `next/image` cannot optimise and which would ship on every load.
 */
export function AboutHero() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="kicker">Fitness that fits your life</div>
            <h1>
              HELLO<span>FIT</span>
              <br />
              YOUR WAY.
            </h1>
            <p>
              Discover a simpler way to explore fitness services, connect with trainers and
              make time for the goals that matter to you. HelloFit brings your fitness
              journey together in one convenient place.
            </p>
            <a className="button" href="#services">
              Explore HelloFit <span>↗</span>
            </a>
          </div>

          <div className="hero-visual">
            <div className="visual-main">
              <Image
                className="visual-logo"
                src="/hellofit-logo.png"
                alt="HelloFit"
                width={120}
                height={120}
                priority
              />
            </div>
            <div className="float-card float-one">
              Find your fit<small>Explore services for your goals</small>
            </div>
            <div className="float-card float-two">
              Move with purpose<small>Make every session count</small>
            </div>
          </div>
        </div>
      </section>

      <div className="tagline-band">
        Your time, <span>Your Place</span>
      </div>
    </>
  );
}
