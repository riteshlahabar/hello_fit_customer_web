import Image from 'next/image';
import { steps } from '@/data/home';

/** The steps from exploring to booking. */
export function HowItWorks() {
  return (
    <section id="how">
      <div className="container how-grid">
        <div className="how-visual">
          <Image
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85"
            alt="Person working towards their fitness goals"
            fill
            sizes="(max-width:950px) 100vw, 40vw"
          />
          <div className="visual-note">
            <strong>
              Your time.
              <br />
              Your place.
            </strong>
            <span>Fitness that works around you.</span>
          </div>
        </div>

        <div>
          <div className="eyebrow">Simple from the start</div>
          <h2
            style={{
              fontFamily: "'Anton',sans-serif",
              fontSize: 'clamp(38px,4.4vw,54px)',
              fontWeight: 400,
              lineHeight: 1.08,
              textTransform: 'uppercase',
              margin: '14px 0 0',
            }}
          >
            Your next step
            <br />
            is a few clicks away.
          </h2>
          <p
            style={{
              color: 'var(--muted)',
              fontSize: 12,
              marginTop: 15,
              maxWidth: 450,
            }}
          >
            Finding fitness support should feel easy. HelloFit is designed to help you go
            from exploring to booking with clarity.
          </p>

          <div className="steps">
            {steps.map((step) => (
              <div className="step" key={step.no}>
                <div className="step-no">{step.no}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
