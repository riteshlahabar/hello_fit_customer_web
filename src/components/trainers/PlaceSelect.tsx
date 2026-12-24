'use client';

// The location dropdown, drawn twice on Find a Trainer: in the search panel
// and in the sidebar. It lists every served city followed by its areas, so an
// area chosen in the home search box is shown here and can be changed.

import type { Place } from '@/lib/places';
import type { ProviderFilters } from '@/lib/providers';

export function PlaceSelect({
  label,
  filters,
  places,
  onChange,
}: {
  label: string;
  filters: ProviderFilters;
  places: Place[];
  onChange: (next: ProviderFilters) => void;
}) {
  return (
    <select
      aria-label={label}
      value={filters.areaId ?? filters.cityId ?? ''}
      onChange={(e) => {
        const place = places.find((row) => row.id === e.target.value);
        // Both are written every time: an area left behind under a newly
        // chosen city matches nobody.
        onChange({ ...filters, cityId: place?.cityId, areaId: place?.areaId, page: 1 });
      }}
    >
      <option value="">All locations</option>
      {places.map((place) => (
        <option key={place.id} value={place.id}>
          {place.label}
        </option>
      ))}
    </select>
  );
}
