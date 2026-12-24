'use client';

// The search panel's category dropdown. It also lists the services, so one
// chosen in the home search box is shown here and can be changed.
//
// While a package is being booked `services` is not passed: that service is
// already decided, and the dropdown stays the plain category list.

import type { ProviderFilters } from '@/lib/providers';
import type { FilterOption } from './TrainerFilters';

/** The sidebar allows several categories; this shows one only when it is the only one. */
const chosen = (filters: ProviderFilters): string =>
  filters.categoryId?.length === 1 ? filters.categoryId[0] : '';

export function ServiceSelect({
  filters,
  categories,
  services,
  onChange,
}: {
  filters: ProviderFilters;
  categories: FilterOption[];
  services?: FilterOption[];
  onChange: (next: ProviderFilters) => void;
}) {
  const options = (rows: FilterOption[]) =>
    rows.map((row) => (
      <option key={row.id} value={row.id}>
        {row.name}
      </option>
    ));

  return (
    <select
      aria-label={services ? 'Category or service' : 'Category'}
      value={(services ? filters.serviceId : undefined) ?? chosen(filters)}
      onChange={(e) => {
        const id = e.target.value;
        const isService = services?.some((row) => row.id === id);
        onChange({
          ...filters,
          ...(services ? { serviceId: isService ? id : undefined } : {}),
          categoryId: id && !isService ? [id] : undefined,
          page: 1,
        });
      }}
    >
      <option value="">All categories</option>
      {services?.length ? (
        <>
          <optgroup label="Categories">{options(categories)}</optgroup>
          <optgroup label="Services">{options(services)}</optgroup>
        </>
      ) : (
        options(categories)
      )}
    </select>
  );
}
