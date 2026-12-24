import Link from 'next/link';
import type { Metadata } from 'next';
import { SavedBoard } from './SavedBoard';
import './page.css';
import { AccountSidebar } from '@/components/AccountSidebar';

/**
 * Converted from the demo's hellofit-saved-trainers-favourites.html.
 * The markup and styling are the client's design; only the mechanics are React.
 */

export const metadata: Metadata = {
  title: "HelloFit | Saved Trainers",
};

export default function SavedTrainersPage() {
  return (
    <div data-hf-page="saved-trainers">
      <main className="wrap">
        <div className="hf-account-shell">
          <AccountSidebar current="/saved-trainers" />
          <div className="hf-account-main">
            <div className="crumb">
              <Link href="/">Home</Link> / <Link href="/dashboard">My Account</Link> /{' '}
              <span>Saved Trainers</span>
            </div>
            <section className="hero">
              <div>
                <div className="eyebrow">Your personal shortlist</div>
                <h1>
                  SAVED TRAINERS<span style={{ color: 'var(--orange)' }}>.</span>
                </h1>
                <p>Your favourites, all in one place. Ready when you are.</p>
              </div>
              <Link className="btn primary" href="/find-a-trainer">
                ＋ Explore trainers
              </Link>
            </section>
            <SavedBoard />
          </div>
        </div>
      </main>
    </div>
  );
}
