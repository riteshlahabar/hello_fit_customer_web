import Link from 'next/link';
import { TrainerSearch } from '@/components/trainers/TrainerSearch';
import { listFilterOptions } from '@/lib/provider-filters';
import { searchProviders, type ProviderFilters } from '@/lib/providers';
import { getServices } from '@/lib/catalog';
import { listPackages } from '@/lib/packages';
import { labelServices } from '@/lib/search-match';
import { BookingContext } from './BookingContext';
import { FlowTrainerSearch } from './FlowTrainerSearch';
import { SearchNotice } from './SearchNotice';
import { readSearchLink } from './search-link';
import type { Metadata } from 'next';
import './page.css';

/**
 * Converted from the demo's hellofit-find-a-trainer.html.
 * The markup and styling are the client's design; only the mechanics are React.
 */

export const metadata: Metadata = {
  title: "Find a Trainer | HelloFit",
};

/**
 * `?serviceId=`, `?categoryId=`, `?cityId=` and `?areaId=` come from the
 * home search box and are **filters only**: the visitor is still looking, so
 * the cards open profiles. One id each; see `readSearchLink`.
 *
 * `?service=` is not the same thing. It means a package was already picked for
 * that service, and turns each card into "Select trainer".
 *
 * `?category=` beside a service is different — it marks the category booking
 * flow, whose list is narrowed by health answers. See `FlowTrainerSearch`.
 */
export default async function FindATrainerPage({
  searchParams,
}: {
  searchParams: Promise<{
    serviceId?: string;
    categoryId?: string;
    cityId?: string;
    areaId?: string;
    service?: string;
    package?: string;
    category?: string;
  }>;
}) {
  const { service, package: packageId, category, ...link } = await searchParams;

  /**
   * `?service=` and `?package=` arrive from the package cards (client,
   * 21 Nov 2026). The service becomes the filter — only providers an
   * administrator approved for *that* service may be offered — and both ride
   * on to the booking wizard, which is what stops the flow re-asking for a
   * service and pricing the booking at the base rate.
   */
  const booking = Boolean(service);
  const flowCategory = booking ? category : undefined;

  const [{ categories, places }, services, packages] = await Promise.all([
    listFilterOptions(),
    getServices(undefined, booking ? 0 : undefined),
    booking ? listPackages(service) : Promise.resolve([]),
  ]);

  // An empty list here means the call failed: `getServices` and
  // `listFilterOptions` both answer [] then.
  const { filters, notices } = booking
    ? { filters: { serviceId: service }, notices: [] }
    : readSearchLink(link, {
        services: services.length ? services : null,
        categories: categories.length ? categories : null,
        places,
      });
  const initialFilters: ProviderFilters = { page: 1, ...filters };

  // Rendered on the server so the list is never briefly empty; every change
  // after that is fetched in the browser by `TrainerSearch`.
  const { rows, meta, error } = flowCategory
    ? { rows: [], meta: null, error: null }
    : await searchProviders(initialFilters);

  const chosenService = services.find((row) => row.id === service);
  const chosenPackage = packages.find((row) => row.id === packageId);

  const search = {
    initialRows: rows,
    initialMeta: meta,
    initialError: error,
    categories,
    places: places ?? [],
    services: booking ? undefined : labelServices(services).map(({ id, label }) => ({ id, name: label })),
    initialFilters,
    booking: chosenService
      ? {
          serviceId: chosenService.id,
          serviceName: chosenService.name,
          packageId: chosenPackage?.id,
          categoryId: flowCategory,
        }
      : undefined,
  };

  return (
    <div data-hf-page="find-a-trainer">
      <main id="top"><div className="container"><div className="breadcrumb"><Link href="/">Home</Link> / <span>Find a Trainer</span></div><section className="page-hero"><div><div className="eyebrow">Your goals deserve the right guide</div><h1>Find your <em>fitness</em><br />person.</h1><p className="hero-copy">Explore fitness professionals, compare services and find a trainer whose expertise, style and schedule fit your life.</p></div><div className="hero-side"><strong>Your next step starts here.</strong><p>Choose what you want to work on and discover sample profiles in this prototype.</p><div className="mini-stats"><div><b>8</b><span>Categories</span></div><div><b>Flexible</b><span>Session options</span></div><div><b>For you</b><span>Personal fit</span></div></div></div></section><BookingContext service={chosenService} pack={chosenPackage} categoryId={flowCategory} />{flowCategory ? <FlowTrainerSearch categoryId={flowCategory} {...search} /> : <><SearchNotice notices={notices} /><TrainerSearch key={JSON.stringify(initialFilters)} {...search} /></>}<section className="container cta"><div><h2>Not sure where to start?</h2><p>Explore fitness categories and find a service that fits your goals.</p></div><Link className="btn" href="/#categories">Explore Categories ↗</Link></section></div></main><div className="toast" id="toast" role="status" aria-live="polite"></div>
    </div>
  );
}
