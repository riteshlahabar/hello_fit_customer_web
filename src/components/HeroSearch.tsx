'use client';

// Hero search panel: service tabs plus the service and location fields.
//
// **The tabs and the suggestions are administered, not hardcoded.** They were
// a fixed array in `src/data/home.ts` naming services that did not exist in
// the database at all ("Pilates", "Functional Fitness"), so the homepage
// advertised things nobody could book. They come from `GET /categories`,
// `GET /services` and the served cities and areas, all kept in the admin panel.
//
// Fetched on the server by `(site)/page.tsx` and passed down, rather than
// fetched here: the hero is the first thing a crawler reads, and
// `state/decisions.md` puts the site behind a Next.js server for exactly that.
//
// Searching opens Find a Trainer with the choices as filters. It used to open
// `/booking`, which read the service only, so "Where?" did nothing. **Only ids
// go in the address, never the typed words**, and text that matches nothing
// stops here with a message under its field instead of being dropped.

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ApiCategory, ApiService } from '@/lib/catalog';
import type { Place } from '@/lib/places';
import { labelServices, matchPlace, matchService } from '@/lib/search-match';
import { HeroSearchField } from './HeroSearchField';
import './hero-search.css';

/** The "everything" tab the demo opens on. Not a category, so it has no id. */
const ALL = { id: '', label: 'All services' };

interface Props {
  categories: ApiCategory[];
  services: ApiService[];
  /** Null when the list could not be loaded, which is not "we serve nowhere". */
  places: Place[] | null;
}

interface Errors {
  service?: string;
  place?: string;
}

export function HeroSearch({ categories, services, places }: Props) {
  const router = useRouter();

  const [activeId, setActiveId] = useState(ALL.id);
  const [service, setService] = useState('');
  const [location, setLocation] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const serviceRef = useRef<HTMLInputElement>(null);
  const placeRef = useRef<HTMLInputElement>(null);

  /**
   * One tab per active category, straight from `GET /categories` — the table
   * the admin panel's Category screen writes (PDF 6.5).
   *
   * Deriving them from the services instead was the first attempt and it was
   * wrong: 6.5's acceptance criterion is "Active categories appear on
   * customer-facing platforms", and a category created and activated but with
   * no service published under it yet would never have shown up.
   */
  const tabs = useMemo(
    () => [ALL, ...categories.map((c) => ({ id: c.id, label: c.name }))],
    [categories],
  );

  /** Suggestions narrow to the chosen tab, so the tab actually does something. */
  const suggestions = useMemo(
    () =>
      labelServices(activeId ? services.filter((s) => s.category?.id === activeId) : services),
    [services, activeId],
  );

  /** Adds the typed service, or the tab, to `params`. Returns what went wrong. */
  function addService(params: URLSearchParams): string | undefined {
    const typed = service.trim();
    if (!typed) {
      if (activeId) params.set('categoryId', activeId);
      return undefined;
    }
    if (services.length === 0) {
      return 'We could not load our services just now. Please reload the page and try again.';
    }

    const tab = categories.filter((c) => c.id === activeId);
    const match = matchService(typed, suggestions, activeId ? tab : categories);
    if (match.kind === 'found') {
      params.set(match.row.type === 'service' ? 'serviceId' : 'categoryId', match.row.id);
      return undefined;
    }
    if (match.kind === 'several') {
      return `More than one service fits “${typed}”. Please choose one from the list.`;
    }
    return `We do not have a service called “${typed}”${
      tab[0] ? ` in ${tab[0].name}` : ''
    }. Please choose one from the list.`;
  }

  /** The same for the place. */
  function addPlace(params: URLSearchParams): string | undefined {
    const typed = location.trim();
    if (!typed) return undefined;
    if (!places) {
      return 'We could not load our areas just now. Please reload the page and try again.';
    }

    const match = matchPlace(typed, places);
    if (match.kind === 'found') {
      params.set('cityId', match.row.cityId);
      if (match.row.areaId) params.set('areaId', match.row.areaId);
      return undefined;
    }
    return match.kind === 'several'
      ? `More than one place fits “${typed}”. Please choose one from the list.`
      : `We could not find “${typed}” in the places we serve. Choose an area or city from the list, or leave this empty.`;
  }

  function search() {
    const params = new URLSearchParams();
    const found: Errors = { service: addService(params), place: addPlace(params) };
    setErrors(found);

    if (found.service) return serviceRef.current?.focus();
    if (found.place) return placeRef.current?.focus();

    const query = params.toString();
    router.push(query ? `/find-a-trainer?${query}` : '/find-a-trainer');
  }

  return (
    <div className="container hero-search-wrap">
      <div className="hero-search-panel" id="search">
        <div className="search-tabs" role="tablist" aria-label="Fitness service">
          {tabs.map((tab) => (
            <button
              key={tab.id || 'all'}
              className={tab.id === activeId ? 'search-tab active' : 'search-tab'}
              type="button"
              role="tab"
              aria-selected={tab.id === activeId}
              onClick={() => {
                setActiveId(tab.id);
                // Picking a tab clears a service that belongs to another one,
                // so the field never disagrees with the tab above it.
                setService('');
                setErrors((now) => ({ ...now, service: undefined }));
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="search-panel hero-search-fields">
          <HeroSearchField
            id="serviceInput"
            listId="serviceOptions"
            icon="⌕"
            label="What are you looking for?"
            placeholder={suggestions[0]?.name ?? 'Yoga, personal training...'}
            value={service}
            options={suggestions}
            error={errors.service}
            inputRef={serviceRef}
            onChange={(value) => {
              setService(value);
              setErrors((now) => ({ ...now, service: undefined }));
            }}
            onEnter={search}
          />

          <HeroSearchField
            id="locationInput"
            listId="placeOptions"
            icon="⌖"
            label="Where?"
            placeholder="Enter your area or city"
            value={location}
            options={places ?? []}
            error={errors.place}
            inputRef={placeRef}
            onChange={(value) => {
              setLocation(value);
              setErrors((now) => ({ ...now, place: undefined }));
            }}
            onEnter={search}
          />

          <button className="btn btn-primary" onClick={search}>
            Search <span>↗</span>
          </button>
        </div>
      </div>
    </div>
  );
}
