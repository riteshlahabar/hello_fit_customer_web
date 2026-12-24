'use client';

// The wide search bar above the results — the demo's `.search-panel`.
//
// It writes into the same filter state as the sidebar rather than keeping its
// own: in the demo the two were separate controls that could disagree, and a
// city chosen up here while the sidebar still said "All locations" is a bug
// waiting to be reported.
//
// Its "Search Trainers" button submits the form. The list already updates as
// the visitor types (debounced in `TrainerSearch`), so the button is there for
// the people who expect to press something — it is not a no-op, it just has
// nothing left to do by the time it is clicked.

import type { ProviderFilters } from '@/lib/providers';
import type { Place } from '@/lib/places';
import { PlaceSelect } from './PlaceSelect';
import { ServiceSelect } from './ServiceSelect';
import type { FilterOption } from './TrainerFilters';

interface Props {
  filters: ProviderFilters;
  categories: FilterOption[];
  places: Place[];
  /** Offered beside the categories, except while booking one service. */
  services?: FilterOption[];
  onChange: (next: ProviderFilters) => void;
}

export function TrainerSearchPanel({ filters, categories, places, services, onChange }: Props) {
  return (
    <form
      className="search-panel"
      aria-label="Search trainers"
      onSubmit={(e) => e.preventDefault()}
    >
      <label className="field">
        <span className="sym">⌕</span>
        <input
          placeholder="Trainer name, skill or service"
          value={filters.q ?? ''}
          onChange={(e) => onChange({ ...filters, q: e.target.value, page: 1 })}
        />
      </label>

      <label className="field">
        <span className="sym">⌖</span>
        <PlaceSelect
          label="City or area"
          filters={filters}
          places={places}
          onChange={onChange}
        />
      </label>

      <label className="field">
        <span className="sym">✳</span>
        <ServiceSelect
          filters={filters}
          categories={categories}
          services={services}
          onChange={onChange}
        />
      </label>

      <button className="btn primary" type="submit">
        Search Trainers ↗
      </button>
    </form>
  );
}
