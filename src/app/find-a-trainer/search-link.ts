// Turns the address the home search box opens into filters.
//
// The ids are checked against the live lists. A link can be old or edited by
// hand, and a filter for something we no longer offer must be said, not
// quietly applied (an empty page) or quietly dropped (everyone).

import type { FilterOption } from '@/components/trainers/TrainerFilters';
import type { Place } from '@/lib/places';
import type { ProviderFilters } from '@/lib/providers';

export interface SearchLink {
  serviceId?: string;
  categoryId?: string;
  cityId?: string;
  areaId?: string;
}

/** A list that could not be loaded is null, and nothing is judged against it. */
export interface KnownLists {
  services: FilterOption[] | null;
  categories: FilterOption[] | null;
  places: Place[] | null;
}

const isKnown = (id: string, rows: { id: string }[] | null) =>
  rows === null || rows.some((row) => row.id === id);

export function readSearchLink(
  link: SearchLink,
  known: KnownLists,
): { filters: ProviderFilters; notices: string[] } {
  const filters: ProviderFilters = {};
  const notices: string[] = [];

  // The service is the narrower filter, so a category beside it adds nothing.
  if (link.serviceId) {
    if (isKnown(link.serviceId, known.services)) filters.serviceId = link.serviceId;
    else notices.push('The service in this link is not offered now, so trainers of every service are shown.');
  } else if (link.categoryId) {
    if (isKnown(link.categoryId, known.categories)) filters.categoryId = [link.categoryId];
    else notices.push('The category in this link is not offered now, so trainers of every category are shown.');
  }

  const placeId = link.areaId ?? link.cityId;
  if (placeId) {
    const place = known.places?.find((row) => row.id === placeId);
    if (place) {
      filters.cityId = place.cityId;
      filters.areaId = place.areaId;
    } else if (known.places === null) {
      filters.cityId = link.cityId;
      filters.areaId = link.areaId;
    } else {
      notices.push('The place in this link is not one we serve now, so trainers everywhere are shown.');
    }
  }

  return { filters, notices };
}
