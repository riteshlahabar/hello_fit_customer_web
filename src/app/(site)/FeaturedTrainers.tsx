import Link from 'next/link';
import { TrainerCard } from '@/components/TrainerCard';
import type { ProviderCard } from '@/lib/providers';

/** The highest-rated trainers, as the API returned them. */
export function FeaturedTrainers({ featured }: { featured: ProviderCard[] }) {
  return (
    <section className="featured" id="trainers">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-name">Featured Trainer</div>
            <div className="eyebrow">A great place to start</div>
            <h2>
              Meet your next
              <br />
              fitness favourite.
            </h2>
          </div>
          <p>
            A few of the highest-rated trainers on HelloFit. Open a profile to
            see their services, prices and the areas they cover.
          </p>
          <Link className="text-link" href="/find-a-trainer">
            Explore all trainers ↗
          </Link>
        </div>

        {/* No fallback: a failed call renders no cards rather than the three
            invented trainers this band used to show. A fake person with a
            Book button is worse than an empty band. */}
        {featured.length > 0 ? (
          <div className="trainer-grid">
            {featured.map((trainer) => (
              <TrainerCard key={trainer.id} trainer={trainer} />
            ))}
          </div>
        ) : (
          <p className="muted">
            No trainers are listed yet. <Link href="/find-a-trainer">Search</Link>{' '}
            to see everyone as they join.
          </p>
        )}
      </div>
    </section>
  );
}
