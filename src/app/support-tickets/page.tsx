import Link from 'next/link';
import type { Metadata } from 'next';
import { getSupportContact } from '@/lib/support';
import { ContactCards } from './ContactCards';
import { ContactForm } from './ContactForm';
import { ContactSide } from './ContactSide';
import './page.css';
import './form.css';

/**
 * Converted from the demo's hellofit-contact-support-tickets.html.
 * The markup and styling are the client's design. The form is saved and read
 * in Admin -> Support Messages; the contact details come from the API.
 */

export const metadata: Metadata = {
  title: 'HelloFit | Contact Us',
};

export default async function ContactPage() {
  const contact = await getSupportContact();

  return (
    <div data-hf-page="support-tickets">
      <main className="container">
        <div className="crumb"><Link href="/">Home</Link> / <b>Contact Us</b></div>

        <section className="hero">
          <div>
            <div className="eyebrow">We&apos;re here to help</div>
            <h1>LET&apos;S GET YOU<br />BACK ON TRACK.</h1>
            <p>Questions about a booking, payment or trainer? Send us a message and our support team will read it.</p>
          </div>
          <div className="hero-art">💬</div>
        </section>

        <ContactCards contact={contact} />

        <div className="layout">
          <div><ContactForm /></div>
          <ContactSide contact={contact} />
        </div>
      </main>
    </div>
  );
}
