import Link from 'next/link';

import { serviceItems } from './content';

/**
 * "Everything to help you get moving" plus the closing panel.
 *
 * Both calls to action go to `/find-a-trainer`, which is the real search screen
 * (§5.5). The design pointed them at `index.html#search` and `#services` — a dead
 * file name and an anchor on the page the visitor was already reading.
 */
export function AboutServices() {
  return (
    <>
      <section className="section" id="services">
        <div className="container services-layout">
          <div className="services-copy">
            <div className="kicker">Explore HelloFit</div>
            <h2>Everything to help you get moving.</h2>
            <p>
              Explore fitness options and tools designed to help you take the next step,
              build consistency and stay connected with your fitness journey.
            </p>
          </div>

          <div className="service-list">
            {serviceItems.map((item) => (
              <div className="service-item" key={item.label}>
                <i>{item.icon}</i>
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section" id="contact">
        <div className="container">
          <div className="cta-panel">
            <div className="cta-copy">
              <h2>Ready to get moving?</h2>
              <p>Discover your next step with HelloFit.</p>
            </div>
            <Link className="button" href="/find-a-trainer">
              Explore Services&nbsp; ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
