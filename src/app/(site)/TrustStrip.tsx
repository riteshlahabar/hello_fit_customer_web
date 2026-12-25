import { trustItems } from '@/data/home';

/** The strip of promises under the hero. */
export function TrustStrip() {
  return (
    <div className="trust-strip">
      <div className="container trust-grid">
        {trustItems.map((item) => (
          <div className="trust-item" key={item.title}>
            <div className="trust-icon">{item.icon}</div>
            <div>
              <strong>{item.title}</strong>
              <span>{item.sub}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
