import Link from 'next/link';
import { CONTACT_FAQ } from '@/data/help-faq';
import type { SupportContact } from '@/lib/support';

const SHORTCUTS = [
  { href: '/my-bookings', label: 'Manage my bookings' },
  { href: '/refunds', label: 'Refunds' },
  { href: '/billing', label: 'Billing history' },
];

/** The right-hand column: questions, support information and shortcuts. */
export function ContactSide({ contact }: { contact: SupportContact | null }) {
  const rows = [
    { label: 'Phone', value: contact?.phone },
    { label: 'Email', value: contact?.email },
    { label: 'Support hours', value: contact?.hours },
  ].filter((row) => row.value);

  return (
    <aside>
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Frequently asked questions</h2>
            <div className="sub">You might find an answer straight away</div>
          </div>
        </div>
        <div className="faq-wrap">
          {CONTACT_FAQ.map((faq) => (
            <details className="faq-item" key={faq.id}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
          <div style={{ marginTop: '12px' }}>
            <Link href="/help" style={{ fontSize: '10px', color: 'var(--orange)', fontWeight: '800', textDecoration: 'none' }}>
              Visit full Help Centre →
            </Link>
          </div>
        </div>
      </section>

      {rows.length > 0 && (
        <section className="card" id="supportHours">
          <div className="card-head">
            <div>
              <h2>Support information</h2>
              <div className="sub">How and when to reach us</div>
            </div>
          </div>
          <div className="support-hours">
            {rows.map((row) => (
              <div className="hours-row" key={row.label}>
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Helpful shortcuts</h2>
            <div className="sub">Go directly to the right place</div>
          </div>
        </div>
        <div style={{ padding: '0 22px 20px', display: 'grid', gap: '9px' }}>
          {SHORTCUTS.map((link) => (
            <Link className="secondary" style={{ textDecoration: 'none', textAlign: 'center' }} href={link.href} key={link.href}>
              {link.label} ↗
            </Link>
          ))}
        </div>
      </section>
    </aside>
  );
}
