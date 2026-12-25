import Link from 'next/link';

/** The closing call to action. */
export function QuoteBand() {
  return (
    <section className="quote-band" id="about">
      <div className="container">
        <div className="quote-box">
          <div>
            <h2>Make space for the stronger, healthier you.</h2>
            <p>Start with one session. Build a routine that feels like yours.</p>
          </div>
          <Link className="btn" href="/find-a-trainer">
            Find your HelloFit ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
