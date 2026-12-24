// What the "Available for booking" tab says besides its cards: still asking,
// nobody free, no address to ask about, or no answer from the API.

import { SavedEmpty } from './SavedEmpty';
import type { OpeningsState } from './useOpenings';

export function AvailabilityNote({
  state,
  shown,
  unknown,
  onRetry,
}: {
  state: OpeningsState;
  /** Cards on screen. */
  shown: number;
  /** Trainers the API gave no answer for. */
  unknown: number;
  onRetry: () => void;
}) {
  if (state === 'no-address') {
    return (
      <SavedEmpty
        title="Add your address first"
        text="We check each trainer's free days for the address your sessions are at."
        action={{ label: 'Add address', href: '/profile' }}
      />
    );
  }

  if (state === 'idle' || state === 'checking') {
    return shown > 0 ? (
      <div className="hint" role="status">Checking the other trainers…</div>
    ) : (
      <SavedEmpty title="Checking available days…" />
    );
  }

  if (state === 'failed' || (unknown > 0 && shown === 0)) {
    return (
      <SavedEmpty
        title="We could not check available days"
        text="Please try again in a moment."
        action={{ label: 'Try again', onClick: onRetry }}
      />
    );
  }

  if (unknown > 0) {
    return (
      <div className="hint" role="status">
        We could not check {unknown} of your saved trainers. Open this tab again to retry.
      </div>
    );
  }

  return shown === 0 ? (
    <SavedEmpty
      title="No free days right now"
      text="None of these trainers has an open day at your address yet."
    />
  ) : null;
}
