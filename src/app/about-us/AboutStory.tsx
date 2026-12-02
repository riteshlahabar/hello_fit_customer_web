/** "Fitness made simple, for everyone" — the design's two-column story block. */
export function AboutStory() {
  return (
    <section className="section" id="about">
      <div className="container about-grid">
        <div className="about-art">
          <div className="about-art-card">
            <strong>
              Move better.
              <br />
              Feel stronger.
            </strong>
            <p>Make every step of your fitness journey count with HelloFit.</p>
          </div>
        </div>

        <div className="about-copy">
          <div className="kicker">About HelloFit</div>
          <h2>
            Fitness made simple, <span>for everyone.</span>
          </h2>
          <p>
            HelloFit is designed to make discovering and booking fitness services simple
            and convenient. Find trainers, explore services, choose a session that works
            for your schedule, and keep your fitness journey organized in one place.
          </p>
          <p>
            Whether you are taking your first step toward a healthier routine or looking
            to stay consistent with your training, HelloFit brings useful fitness tools
            and service access together in a simple experience.
          </p>
        </div>
      </div>
    </section>
  );
}
