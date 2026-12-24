'use client';

// The heart on a trainer card — the design's control, finally wired.
//
// It drew `♡` and raised a toast saying favourites were not available, from
// the day the design arrived until 13 Nov 2026. It now writes to
// `/favourites`.
//
// **Optimistic, but it puts itself back.** The heart fills on the tap, before
// the request answers, because a quarter-second of nothing feels broken on a
// phone. If the call fails the fill is reverted and the toast says so — a
// heart that stays filled over a save that did not happen is the one outcome
// worth more than the latency.
//
// Signed out, it sends the visitor to log in rather than silently doing
// nothing, and back to the page they were on afterwards.
//
// The state is `saved-store.ts`, not this component's: the same trainer can
// have two hearts on one page.

import { useRouter } from 'next/navigation';
import { isSignedIn } from '@/lib/auth';
import { loginHref } from '@/lib/category-flow';
import { setSaved, useSaved } from '@/lib/saved-store';
import { useToast } from '../Toast';

export function SaveHeart({
  instructorId,
  name,
  onChange,
  className = 'heart',
  label,
}: {
  instructorId: string;
  name: string;
  /** Lets a list drop the card when it is un-saved. */
  onChange?: (saved: boolean) => void;
  /**
   * The design draws this control twice: a bare heart on a photo (`.heart`)
   * and a labelled button on the trainer profile (`.btn outline`).
   * Same behaviour, two skins — one component rather than two, so a fix to
   * the optimistic revert below cannot land on only one of them.
   */
  className?: string;
  /** Text beside the heart until it is saved. Omitted on a photo. */
  label?: string;
}) {
  const { saved, busy } = useSaved(instructorId);
  const router = useRouter();
  const showToast = useToast();

  async function toggle() {
    if (!isSignedIn()) {
      const { pathname, search } = window.location;
      router.push(loginHref(pathname + search));
      return;
    }

    const wanted = !saved;

    if (!(await setSaved(instructorId, wanted))) {
      showToast('Could not update your saved trainers. Please try again.');
      return;
    }

    showToast(wanted ? `${name} saved` : `${name} removed from saved`);
    onChange?.(wanted);
  }

  return (
    <button
      className={className}
      aria-label={saved ? `Remove ${name} from saved trainers` : `Save ${name}`}
      aria-pressed={saved}
      disabled={busy}
      style={{ color: saved ? '#E33E29' : undefined }}
      onClick={() => void toggle()}
    >
      {saved ? '♥' : '♡'}
      {label ? ` ${saved ? 'Saved' : label}` : null}
    </button>
  );
}
