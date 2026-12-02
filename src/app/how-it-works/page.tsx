import type { Metadata } from 'next';

import { HowHero } from './HowHero';
import { HowSteps } from './HowSteps';
import './page.css';

/**
 * `/how-it-works` — converted from the client's
 * HelloFit_How_It_Works_Desktop_Website.html (supplied 02-12-2026). The markup and
 * styling are the client's design; only the mechanics are React.
 *
 * **The design's own header and footer are dropped, not converted** (client,
 * 02-12-2026): the root layout draws the one announcement bar, header and footer
 * every route shares (13 Nov 2026), and this page is no exception. What is here is
 * the page body, and nothing else.
 *
 * **It replaces the menu's `#how` anchor.** How It Works was a scroll to a band of the
 * homepage, so from any of the other 23 routes the menu item navigated home first and
 * then jumped. The homepage band is untouched; the menu no longer points at it. The
 * `#how` id is kept on the hero so an old `/#how` link still lands somewhere sensible.
 */

export const metadata: Metadata = {
  title: 'How It Works | HelloFit',
  description:
    'Three steps from exploring fitness categories to your first booked session — pick a service, choose your professional, and book a time that works.',
};

export default function HowItWorksPage() {
  return (
    <div data-hf-page="how-it-works">
      <main>
        <HowHero />
        <HowSteps />
      </main>
    </div>
  );
}
