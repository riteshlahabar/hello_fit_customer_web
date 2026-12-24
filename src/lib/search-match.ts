// What the visitor meant by the words typed in the home search box.
//
// Both fields are the design's free text, so a typed name has to be matched to
// a real service, category or place. Every outcome is named: a search that
// drops a word it did not understand shows trainers nobody asked for.

export interface Named {
  id: string;
  name: string;
  /** The longer text shown in the suggestions, when it is not the name. */
  label?: string;
}

export type Match<T> =
  | { kind: 'found'; row: T }
  /** More than one fits, and choosing for the visitor would be a guess. */
  | { kind: 'several' }
  | { kind: 'unknown' };

/** Small letters, with commas, dashes and extra spaces out of the way. */
const plain = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();

const exact = <T extends Named>(wanted: string, rows: T[]): T[] =>
  rows.filter((row) => [row.name, row.label ?? row.name].some((name) => plain(name) === wanted));

/** Matches from the start of a word: "viman" finds Viman Nagar, "man" does not. */
const close = <T extends Named>(wanted: string, rows: T[]): T[] =>
  rows.filter(
    (row) =>
      ` ${plain(row.name)}`.includes(` ${wanted}`) ||
      plain(row.label ?? row.name).startsWith(wanted),
  );

function settle<T>(rows: T[]): Match<T> {
  if (rows.length === 1) return { kind: 'found', row: rows[0] };
  return { kind: rows.length ? 'several' : 'unknown' };
}

export function matchPlace<T extends Named>(typed: string, places: T[]): Match<T> {
  const wanted = plain(typed);
  if (!wanted) return { kind: 'unknown' };

  const same = exact(wanted, places);
  return settle(same.length ? same : close(wanted, places));
}

export type Wanted =
  | { type: 'service'; id: string }
  | { type: 'category'; id: string };

/**
 * A service, or a whole category: "Yoga" is the category, and picking one of
 * its services for the visitor would hide the trainers of all the others.
 */
export function matchService(
  typed: string,
  services: (Named & { category?: { id: string } })[],
  categories: Named[],
): Match<Wanted> {
  const wanted = plain(typed);
  if (!wanted) return { kind: 'unknown' };

  const service = (id: string): Match<Wanted> => ({ kind: 'found', row: { type: 'service', id } });
  const category = (id: string): Match<Wanted> => ({ kind: 'found', row: { type: 'category', id } });

  const sameServices = exact(wanted, services);
  if (sameServices.length === 1) return service(sameServices[0].id);
  if (sameServices.length > 1) return { kind: 'several' };

  const sameCategories = exact(wanted, categories);
  if (sameCategories.length === 1) return category(sameCategories[0].id);

  const nearServices = close(wanted, services);
  const nearCategories = close(wanted, categories);
  if (nearServices.length === 1) return service(nearServices[0].id);

  // "garbha" fits one category and only services inside it.
  if (
    nearCategories.length === 1 &&
    nearServices.every((row) => row.category?.id === nearCategories[0].id)
  ) {
    return category(nearCategories[0].id);
  }

  return { kind: nearServices.length || nearCategories.length ? 'several' : 'unknown' };
}

/** Gives services that share a name the category too, so each can be picked. */
export function labelServices<T extends Named & { category?: { name: string } }>(
  services: T[],
): (T & { label: string })[] {
  return services.map((row) => {
    const shared = services.filter((other) => other.name === row.name).length > 1;
    return {
      ...row,
      label: shared && row.category ? `${row.name} (${row.category.name})` : row.name,
    };
  });
}
