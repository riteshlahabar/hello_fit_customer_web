import { HeroSearch } from '@/components/HeroSearch';
import { AboutSection } from './AboutSection';
import { CategoryGrid } from './CategoryGrid';
import { FeaturedTrainers } from './FeaturedTrainers';
import { HeroBanner } from './HeroBanner';
import { HomeReviews } from './HomeReviews';
import { HowItWorks } from './HowItWorks';
import { QuoteBand } from './QuoteBand';
import { TrustStrip } from './TrustStrip';
import { getApiCategories, getCategories, getServices } from '@/lib/catalog';
import { getHomeBanner } from '@/lib/content';
import { getHomeReviews } from '@/lib/home-reviews';
import { listPlaces } from '@/lib/places';
import { topProviders } from '@/lib/providers';

// Server component: the category grid is fetched before render, so the
// markup the crawler sees is the finished page. `getCategories` falls back
// to the static array if the API is unreachable, so this never blanks.
export default async function Home() {
  // Both in one pass: the hero search tabs are the categories and its
  // suggestions are the services, so the admin panel drives the search bar.
  // Three reads, one pass. `categories` is the grid view model (capped at
  // four by the design); `searchCategories` is every active category, which
  // PDF 6.5 requires to appear on customer-facing platforms.
  // `featured` is the three highest-rated providers — the band that showed
  // three invented people until 13 Nov 2026 (Phase 5).
  // `banner` is the hero copy the admin panel edits (PDF 6.11, 02-12-2026);
  // it falls back to `data/home.ts` so a content outage cannot blank the page.
  // `places` is what the search box's "Where?" suggests and accepts.
  const [categories, searchCategories, services, featured, banner, reviews, places] =
    await Promise.all([
      getCategories(),
      getApiCategories(),
      getServices(),
      topProviders(3),
      getHomeBanner(),
      getHomeReviews(),
      listPlaces(),
    ]);

  return (
    <main id="home">
      {/* Hero ------------------------------------------------------------------ */}
      {/* The banner is editable in the admin panel (Settings → Home Banner,
          PDF 6.11). The search panel below it is not, and is unchanged. */}
      <section className="hero hero-banner">
        <HeroBanner banner={banner} />
        <HeroSearch categories={searchCategories} services={services} places={places} />
      </section>

      <TrustStrip />
      <AboutSection />
      <CategoryGrid categories={categories} />
      <FeaturedTrainers featured={featured} />
      <HowItWorks />
      <QuoteBand />

      {/* Real reviews an admin ticked; nothing at all when there are none ------ */}
      <HomeReviews reviews={reviews} />
    </main>
  );
}
