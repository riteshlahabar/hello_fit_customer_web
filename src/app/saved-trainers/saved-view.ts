// What the Saved Trainers page works out from the customer's own list: the
// three figures, the speciality options, and the search, filter and sort.

import type { SavedTrainer } from '@/lib/favourites';

export type SavedSort = 'recent' | 'rating' | 'priceLow' | 'priceHigh';

export interface SavedFilters {
  search: string;
  /** Empty for all of them. */
  speciality: string;
  sort: SavedSort;
}

export const NO_FILTERS: SavedFilters = { search: '', speciality: '', sort: 'recent' };

/** Services they teach and what they say they specialise in, as one list. */
const specialitiesOf = (trainer: SavedTrainer): string[] => [
  ...trainer.categories.map((category) => category.name),
  ...trainer.specialisations,
];

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Every speciality on the list once, whatever its capitals. */
export function specialityOptions(rows: SavedTrainer[]): string[] {
  const byKey = new Map<string, string>();
  for (const name of rows.flatMap(specialitiesOf)) {
    const key = name.trim().toLowerCase();
    if (key && !byKey.has(key)) byKey.set(key, name.trim());
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
}

/** Null where nobody on the list has the figure. */
export function savedFigures(rows: SavedTrainer[]) {
  const rated = rows.filter((row) => row.ratingCount > 0);
  const prices = rows.flatMap((row) => (row.fromPrice === null ? [] : [row.fromPrice]));

  return {
    averageRating: rated.length
      ? rated.reduce((sum, row) => sum + row.rating, 0) / rated.length
      : null,
    lowestPrice: prices.length ? Math.min(...prices) : null,
  };
}

/** A trainer with no reviews or no price goes last, whichever way it sorts. */
const ORDER: Record<SavedSort, ((a: SavedTrainer, b: SavedTrainer) => number) | null> = {
  // The API's own order: newest saved first.
  recent: null,
  rating: (a, b) => ratingOf(b) - ratingOf(a) || b.ratingCount - a.ratingCount,
  priceLow: (a, b) => (a.fromPrice ?? Infinity) - (b.fromPrice ?? Infinity) || 0,
  priceHigh: (a, b) => (b.fromPrice ?? -1) - (a.fromPrice ?? -1),
};

const ratingOf = (row: SavedTrainer) => (row.ratingCount > 0 ? row.rating : -1);

export function applyFilters(rows: SavedTrainer[], filters: SavedFilters): SavedTrainer[] {
  const words = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const found = rows.filter((row) => {
    const text = [row.name, ...specialitiesOf(row)].join(' ').toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!filters.speciality ||
        specialitiesOf(row).some((name) => same(name, filters.speciality)))
    );
  });

  const order = ORDER[filters.sort];
  return order ? found.sort(order) : found;
}
