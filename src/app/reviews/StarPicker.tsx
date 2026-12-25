'use client';

const STARS = [1, 2, 3, 4, 5];

/** The design's star row: five buttons, `on` for the chosen ones. */
export function StarPicker({ value, onPick, label }: { value: number; onPick: (n: number) => void; label: string }) {
  return (
    <div className="rating-input" aria-label={label}>
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          data-rating={n}
          className={n <= value ? 'on' : ''}
          aria-label={`${n} star${n === 1 ? '' : 's'}`}
          onClick={() => onPick(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
