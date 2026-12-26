'use client';

// The category dropdown at the top of the page.
//
// It listed services until 15-12-2026. The client's flow is category first,
// then the health questions, then only the services those answers allow — so
// a dropdown of every service would have been the way around the questions.
//
// The pick travels in the URL, so it survives a reload and the sign-in.

import { useRouter } from 'next/navigation';
import type { ApiCategory } from '@/lib/catalog';
import { packagesHref } from '@/lib/category-flow';

export function CategoryPicker({
  categories,
  selected,
  trainer,
}: {
  categories: ApiCategory[];
  selected?: string;
  /** Chosen before the service; only their categories are listed. */
  trainer?: { id: string; name: string };
}) {
  const router = useRouter();

  if (categories.length === 0) return null;

  return (
    <div className="service-picker">
      <label htmlFor="package-category">Choose your category</label>

      <select
        id="package-category"
        value={selected ?? ''}
        onChange={(event) =>
          router.push(packagesHref(event.target.value, undefined, trainer?.id), { scroll: false })
        }
      >
        <option value="" disabled>
          Select a category…
        </option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <p className="service-picker-note">
        {trainer ? `You are booking with ${trainer.name}. ` : ''}A few health
        questions come next, so we can show the services and trainers that are right for you.
      </p>
    </div>
  );
}
