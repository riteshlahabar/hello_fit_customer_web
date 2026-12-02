import { values } from './content';

/** "Built around your fitness journey" — the four value cards. */
export function AboutValues() {
  return (
    <section className="section values-section" id="values">
      <div className="container">
        <div className="section-heading">
          <div className="kicker">What we believe in</div>
          <h2>Built around your fitness journey.</h2>
          <p>
            We believe fitness should be accessible, convenient and supportive of the goals
            and routines that matter to you.
          </p>
        </div>

        <div className="values-grid">
          {values.map((value) => (
            <article className="value-card" key={value.number}>
              <div className="value-number">{value.number}</div>
              <h3>{value.title}</h3>
              <p>{value.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
