import type { Metadata } from 'next';

import { AboutHero } from './AboutHero';
import { AboutServices } from './AboutServices';
import { AboutStory } from './AboutStory';
import { AboutValues } from './AboutValues';
import './page.css';

/**
 * `/about-us` — converted from the client's HelloFit_About_Us_Desktop_Website.html
 * (supplied 02-12-2026). The markup and styling are the client's design; only the
 * mechanics are React.
 *
 * **The design's own top strip, header and footer are dropped, not converted**
 * (client, 02-12-2026): the root layout draws the one announcement bar, header and
 * footer every route shares (13 Nov 2026), and this page is no exception. What is
 * here is the page body, and nothing else.
 *
 * **It replaces the menu's `#about-hellofit` anchor.** About Us was a scroll to a
 * band of the homepage, so from any of the other 23 routes the menu item first
 * navigated home and then jumped — and the band carried a fraction of this copy.
 * The homepage band is untouched; it simply is no longer what the menu points at.
 */

export const metadata: Metadata = {
  title: 'About HelloFit | Your time, Your Place',
  description:
    'HelloFit brings fitness services, trainer profiles and session booking together in one place — so finding and keeping a routine fits your life.',
};

export default function AboutUsPage() {
  return (
    <div data-hf-page="about">
      <main>
        <AboutHero />
        <AboutStory />
        <AboutValues />
        <AboutServices />
      </main>
    </div>
  );
}
