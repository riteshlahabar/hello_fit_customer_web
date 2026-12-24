import Link from 'next/link';
import { telHref, type SupportContact } from '@/lib/support';

const LINK = { color: 'var(--orange)', fontWeight: '700' };

function Item({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="contactitem">
      <div className="ci">{icon}</div>
      <div>
        <strong>{title}</strong>
        <small>{children}</small>
      </div>
    </div>
  );
}

/** Phone, email and hours as configured; a value nobody has set is not shown. */
export function ContactSection({ contact }: { contact: SupportContact | null }) {
  const { phone, email, hours } = contact ?? {};

  return (
    <>
      <div className="sectiontitle" id="contact">
        <div>
          <h2>Still need a hand?</h2>
          <p>Send us a message and add your booking ID if your question is about a session.</p>
        </div>
      </div>
      <section className="contactgrid">
        <div className="contactinfo">
          <h3>Let&apos;s get it sorted.</h3>
          <p>For booking or payment questions, keep your booking ID ready so our team can find your booking.</p>
          {phone && <Item icon="☏" title="Call us"><a href={telHref(phone)} style={LINK}>{phone}</a></Item>}
          {email && <Item icon="✉" title="Email support"><a href={`mailto:${email}`} style={LINK}>{email}</a></Item>}
          {hours && <Item icon="◷" title="Support hours">{hours}</Item>}
          {!phone && !email && (
            <Item icon="☏" title="Phone and email">
              Not available right now. Please send us a message instead.
            </Item>
          )}
          <Item icon="▣" title="Booking assistance">
            <Link href="/my-bookings" style={LINK}>Open My Bookings →</Link>
          </Item>
          <Item icon="♡" title="Trainer feedback">
            <Link href="/reviews" style={LINK}>Go to Reviews & Ratings →</Link>
          </Item>
        </div>
        <div className="contactform contactcall">
          <h3>Contact support</h3>
          <p>Write to us on the Contact page. You get a message number when your message is received.</p>
          <Link className="btn primary" href="/support-tickets">Send us a message →</Link>
        </div>
      </section>
    </>
  );
}
