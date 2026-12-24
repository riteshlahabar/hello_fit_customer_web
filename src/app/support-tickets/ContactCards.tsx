import Link from 'next/link';
import { telHref, type SupportContact } from '@/lib/support';

/** The three cards under the hero. A detail nobody has set gets no card. */
export function ContactCards({ contact }: { contact: SupportContact | null }) {
  const { phone, email } = contact ?? {};

  return (
    <section className="contact-cards">
      {phone && (
        <div className="contact-card">
          <div className="contact-icon">☏</div>
          <h3>Call us</h3>
          <p>Speak to our support team during support hours.</p>
          <a href={telHref(phone)}>{phone}</a>
        </div>
      )}
      {email && (
        <div className="contact-card">
          <div className="contact-icon">✉</div>
          <h3>Email support</h3>
          <p>For account, booking and billing questions.</p>
          <a href={`mailto:${email}`}>{email}</a>
        </div>
      )}
      {!phone && !email && (
        <div className="contact-card">
          <div className="contact-icon">☏</div>
          <h3>Phone and email</h3>
          <p>Not available right now. Please send us a message below.</p>
        </div>
      )}
      <div className="contact-card">
        <div className="contact-icon">❔</div>
        <h3>Help centre</h3>
        <p>Find quick answers to common questions.</p>
        <Link href="/help">Browse FAQs →</Link>
      </div>
    </section>
  );
}
