// The option lists behind Find a Trainer's filters.
//
// Both are administered, not invented: categories come from Catalog →
// Categories in the admin panel, places from Masters → Cities and Areas. The demo's
// hard-coded lists ("Personal Training", "Mumbai", …) are gone — a category
// the client adds in the panel shows up here, and one they retire disappears.
//
// Failure is not fatal. If either list cannot be loaded the page still renders
// and searches; the visitor simply gets fewer ways to narrow it. Hiding the
// whole page because a dropdown is empty would be the worse trade.

import { apiGet } from './api';
import { listPlaces, type Place } from './places';
import type { FilterOption } from '@/components/trainers/TrainerFilters';

interface ApiNamed {
  id: string;
  name: string;
}

export interface FilterOptions {
  categories: FilterOption[];
  /** Null when the list could not be loaded. */
  places: Place[] | null;
}

/** Cached for five minutes — master data changes when ops edits it. */
export async function listFilterOptions(): Promise<FilterOptions> {
  const [categories, places] = await Promise.all([
    apiGet<ApiNamed[]>('/categories'),
    listPlaces(),
  ]);

  return {
    categories: (categories ?? []).map(({ id, name }) => ({ id, name })),
    places,
  };
}
