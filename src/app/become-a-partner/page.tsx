import type { Metadata } from 'next';

import { partnerApp } from '@/lib/partner-app';
import './page.css';

/**
 * `/become-a-partner` — the heading and the trainer app's Play Store link, and
 * nothing else on purpose: the client is supplying the real page design later.
 */

export const metadata: Metadata = {
  title: 'Become a Partner | HelloFit',
};

export default function BecomeAPartnerPage() {
  return (
    <div data-hf-page="become-a-partner">
      <main className="wrap">
        <h1>Become a Partner</h1>
        {partnerApp.published ? (
          <a className="btn" href={partnerApp.playStoreUrl} target="_blank" rel="noopener noreferrer">
            Get it on Google Play
          </a>
        ) : (
          <button className="btn" type="button" disabled>
            Coming soon on Google Play
          </button>
        )}
      </main>
    </div>
  );
}
