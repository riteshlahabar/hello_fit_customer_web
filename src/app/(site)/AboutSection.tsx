import Image from 'next/image';
import Link from 'next/link';
import { aboutPoints } from '@/data/home';

/** What HelloFit is, in the design’s own copy. */
export function AboutSection() {
  return (
    <section className="about-section" id="about-hellofit">
      <div className="container about-grid">
        <div className="about-visual">
          <Image
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85"
            alt="Person building a healthy fitness routine"
            width={1000}
            height={1000}
          />
          <div className="about-stamp">
            <strong>
              Your time.
              <br />
              Your place.
            </strong>
            Fitness that works around you.
          </div>
        </div>

        <div className="about-copy">
          <div className="eyebrow">A little about HelloFit</div>
          <h2>
            Fitness should fit <span style={{ color: 'var(--orange)' }}>your life.</span>
          </h2>
          <p>
            HelloFit helps you discover fitness professionals and services that match your
            goals, preferences, and routine. Whether you&rsquo;re beginning your fitness
            journey or building on the progress you&rsquo;ve made, find options that work
            for you.
          </p>
          <p>
            From personal training to yoga and mobility, our goal is to make finding and
            booking a session feel simple, clear, and convenient.
          </p>

          <div className="about-points">
            {aboutPoints.map((point) => (
              <div className="about-point" key={point.label}>
                <span>{point.icon}</span>
                <div>{point.label}</div>
              </div>
            ))}
          </div>

          <Link className="btn btn-primary" href="/find-a-trainer">
            Discover HelloFit <span>↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
