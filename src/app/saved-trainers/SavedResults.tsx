'use client';

// The search row, the tabs and the cards they leave.
//
// The design's third tab, "Online sessions", is gone: every HelloFit session
// is at the customer's address and the API has no online kind to list.

import { useState } from 'react';
import type { SavedTrainer } from '@/lib/favourites';
import { AvailabilityNote } from './AvailabilityNote';
import { SavedEmpty } from './SavedEmpty';
import { SavedList } from './SavedList';
import { SavedToolbar } from './SavedToolbar';
import { applyFilters, NO_FILTERS, specialityOptions } from './saved-view';
import { useOpenings } from './useOpenings';

export function SavedResults({
  rows,
  onRemoved,
}: {
  rows: SavedTrainer[];
  onRemoved: (id: string) => void;
}) {
  const [chosen, setChosen] = useState(NO_FILTERS);
  const [tab, setTab] = useState<'all' | 'available'>('all');
  const { state, openings, check } = useOpenings();

  const specialities = specialityOptions(rows);
  // Un-saving the last trainer of a speciality takes its option away too.
  const filters = specialities.includes(chosen.speciality)
    ? chosen
    : { ...chosen, speciality: '' };

  const matching = applyFilters(rows, filters);
  const shown =
    tab === 'all' ? matching : matching.filter((row) => openings[row.id] === 'open');

  const showAvailable = () => {
    setTab('available');
    void check(rows.map((row) => row.id));
  };

  return (
    <>
      <SavedToolbar filters={filters} specialities={specialities} onChange={setChosen} />

      <div className="tabs">
        <button
          type="button"
          className={tab === 'all' ? 'tab active' : 'tab'}
          aria-pressed={tab === 'all'}
          onClick={() => setTab('all')}
        >
          All saved
        </button>
        <button
          type="button"
          className={tab === 'available' ? 'tab active' : 'tab'}
          aria-pressed={tab === 'available'}
          onClick={showAvailable}
        >
          Available for booking
        </button>
      </div>

      <SavedList rows={shown} onRemoved={onRemoved} />

      {matching.length === 0 ? (
        <SavedEmpty
          title="No saved trainer matches"
          text="Try another name or speciality."
          action={{ label: 'Clear search', onClick: () => setChosen(NO_FILTERS) }}
        />
      ) : tab === 'available' ? (
        <AvailabilityNote
          state={state}
          shown={shown.length}
          unknown={matching.filter((row) => openings[row.id] === 'unknown').length}
          onRetry={showAvailable}
        />
      ) : null}
    </>
  );
}
