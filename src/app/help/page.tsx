import Link from 'next/link';
import type { Metadata } from 'next';
import { getSupportContact } from '@/lib/support';
import { ContactSection } from './ContactSection';
import { HelpTopics } from './HelpTopics';
import { QuickCards } from './QuickCards';
import './page.css';
import './faq.css';

/**
 * Converted from the demo's hellofit-help-support.html.
 * The markup and styling are the client's design; the questions are in
 * `data/help-faq.ts` and the phone, email and hours come from the API.
 */

export const metadata: Metadata = {
  title: 'HelloFit | Help & Support',
};

export default async function HelpPage() {
  const contact = await getSupportContact();

  return (
    <div data-hf-page="help">
      <main className="wrap">
        <div className="crumb">
          <Link href="/">Home</Link> / <Link href="/dashboard">My Account</Link> / <span>Help & Support</span>
        </div>

        <HelpTopics>
          <QuickCards />
        </HelpTopics>

        <ContactSection contact={contact} />

        <section className="bottomcta">
          <div>
            <h3>Ready for your next session?</h3>
            <p>Find a trainer who fits your goals and make time for your wellbeing.</p>
          </div>
          <Link className="btn primary" href="/find-a-trainer">Find a trainer →</Link>
        </section>
      </main>
    </div>
  );
}
