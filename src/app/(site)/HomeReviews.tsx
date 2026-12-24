import type { HomeReview } from '@/lib/home-reviews';
import { ReviewSlider } from './ReviewSlider';
import './home-reviews.css';

const STARS = 5;

/** The first letter as a reader sees it: "प्रि" is one letter, not four. */
function firstLetter(name: string): string {
  const [first] = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name);
  return first?.segment.toUpperCase() ?? '';
}

function ReviewCard({ review }: { review: HomeReview }) {
  const rating = Math.min(STARS, Math.max(0, Math.round(review.rating)));

  return (
    <article className="testimonial-card">
      <div className="testimonial-stars" role="img" aria-label={`${rating} out of ${STARS} stars`}>
        {'★'.repeat(rating)}
        {'☆'.repeat(STARS - rating)}
      </div>
      <p>&ldquo;{review.text.replace(/\s*\n\s*/g, '\n')}&rdquo;</p>
      <div className="testimonial-person">
        <span className="testimonial-letter" aria-hidden="true">
          {firstLetter(review.firstName)}
        </span>
        <div>
          <strong>{review.firstName}</strong>
          <small>{review.serviceName}</small>
        </div>
      </div>
    </article>
  );
}

/** "What our clients say about HelloFit": left out while no review is ticked. */
export function HomeReviews({ reviews }: { reviews: HomeReview[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="testimonials" id="testimonials">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="eyebrow">Real stories, real motivation</div>
            <h2>
              What our clients
              <br />
              <span style={{ color: 'var(--orange)' }}>say about HelloFit.</span>
            </h2>
          </div>
          <p>
            Every fitness journey is personal. Here&rsquo;s what customers say after their
            HelloFit sessions.
          </p>
        </div>

        <ReviewSlider count={reviews.length}>
          {reviews.map((review, index) => (
            <li className="review-slide" key={index}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ReviewSlider>
      </div>
    </section>
  );
}
