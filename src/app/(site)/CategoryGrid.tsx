import Image from 'next/image';
import Link from 'next/link';
import type { Category } from '@/data/home';
import { packagesHref } from '@/lib/category-flow';

/** The four category cards, each opening its packages. */
export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section id="categories">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="eyebrow">Find your kind of movement</div>
            <h2>
              One goal. So many ways
              <br />
              to get there.
            </h2>
          </div>
          <p>
            Start with what you love, or try something new. Explore fitness services and
            find the professional who fits your goals.
          </p>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              className="category-card"
              href={
                category.id
                  ? packagesHref(category.id)
                  : '/find-a-trainer'
              }
              key={category.title}
            >
              <Image
                src={category.image}
                alt={category.alt}
                fill
                sizes="(max-width:950px) 50vw, 25vw"
              />
              <span className="category-number">{category.number}</span>
              <div className="category-content">
                <h3>{category.title}</h3>
                <p>{category.blurb}</p>
              </div>
              <span className="circle-arrow">↗</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
