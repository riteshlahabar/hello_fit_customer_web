import Link from 'next/link';

import { steps } from './content';

/** The three step cards and the closing dark banner. */
export function HowSteps() {
  return (
    <>
      <section className="steps" id="steps">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">Three simple steps</div>
            <h2>
              From discovery
              <br />
              to <span>your first session.</span>
            </h2>
            <p>
              Start with what you want to achieve. HelloFit makes it easier to find the
              right service and take the next step.
            </p>
          </div>

          <div className="step-grid">
            {steps.map((step) => (
              <article className="step-card" data-number={step.number} key={step.number}>
                <div className="step-top">
                  <span className="step-number">STEP {step.number}</span>
                  <span className="step-icon">{step.icon}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <div className="step-foot">{step.footer}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="banner">
        <div className="wrap">
          <div className="banner-inner">
            <div>
              <h2>
                Make space for the stronger,
                <br />
                healthier you.
              </h2>
              <p>Start with one session. Build a routine that feels like yours.</p>
            </div>
            <Link className="btn" href="/find-a-trainer">
              Find your HelloFit ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
