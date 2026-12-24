// The dark panel's figures, from the customer's own list. A figure nobody on
// the list has is left out rather than shown as a zero.

import type { SavedTrainer } from '@/lib/favourites';
import { rupees } from './money';
import { savedFigures } from './saved-view';

export function SavedSummary({ rows }: { rows: SavedTrainer[] }) {
  const { averageRating, lowestPrice } = savedFigures(rows);

  return (
    <section className="summary">
      <div>
        <div className="small">YOUR FITNESS SHORTLIST</div>
        <strong id="savedCount">
          {rows.length} trainer{rows.length === 1 ? '' : 's'} saved
        </strong>
        <div className="small" style={{ marginTop: '7px' }}>
          Keep your favourite coaches close and book when it feels right.
        </div>
      </div>
      <div className="right">
        {averageRating !== null ? (
          <div className="stat">
            <label>Avg. rating</label>
            <strong>
              {averageRating.toFixed(1)}{' '}
              <span style={{ fontSize: '15px', color: '#f0b33c' }}>★</span>
            </strong>
          </div>
        ) : null}
        {lowestPrice !== null ? (
          <div className="stat">
            <label>Starting from</label>
            <strong>{rupees(lowestPrice)}</strong>
          </div>
        ) : null}
      </div>
    </section>
  );
}
