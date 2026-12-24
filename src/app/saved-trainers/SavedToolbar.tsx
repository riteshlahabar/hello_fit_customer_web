// Search, speciality and sort, over the customer's own list.

import type { SavedFilters, SavedSort } from './saved-view';

export function SavedToolbar({
  filters,
  specialities,
  onChange,
}: {
  filters: SavedFilters;
  /** Only the ones on the list, so no option can come back empty. */
  specialities: string[];
  onChange: (filters: SavedFilters) => void;
}) {
  return (
    <div className="toolbar">
      <div className="search">
        <input
          id="search"
          type="search"
          placeholder="Search saved trainers or specialities..."
          aria-label="Search saved trainers"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </div>
      <select
        id="specialty"
        aria-label="Speciality"
        value={filters.speciality}
        onChange={(event) => onChange({ ...filters, speciality: event.target.value })}
      >
        <option value="">All specialities</option>
        {specialities.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <select
        id="sort"
        aria-label="Sort by"
        value={filters.sort}
        onChange={(event) => onChange({ ...filters, sort: event.target.value as SavedSort })}
      >
        <option value="recent">Recently saved</option>
        <option value="rating">Highest rated</option>
        <option value="priceLow">Price: low to high</option>
        <option value="priceHigh">Price: high to low</option>
      </select>
    </div>
  );
}
