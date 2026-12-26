// Which of a category's services the health answers allow — the customer
// app's rule (`category_services_provider.dart`), so both show the same list.

import type { HeldAnswers } from './booking-answers';
import type { ApiService } from './catalog';
import { searchProviders } from './providers';

/**
 * A service carries no tier field; the administrator may name one in it
 * ("Yoga – Premium Trainer") or not ("Yoga – Single"). Keys are the API's
 * `experienceOption` values.
 */
const TIER_WORD: Record<string, string> = {
  PT_UPTO_2Y: 'basic',
  PT_2Y_PLUS: 'standard',
  PT_SP_1Y_PLUS: 'premium',
  PT_SP_3Y_PLUS: 'elite',
};

/**
 * Whether the name fits the allowed tiers. A name with no tier word is not
 * tiered, so it always does — its trainers decide, in `matchServices`.
 */
function inTiers(name: string, tiers: string[]): boolean {
  const words = name.toLowerCase().split(/[^a-z]+/);
  if (!Object.values(TIER_WORD).some((word) => words.includes(word))) return true;
  return tiers.some((tier) => words.includes(TIER_WORD[tier]));
}

/**
 * With no restricting answer, every service. Otherwise those of an allowed
 * tier or of no tier that at least one allowed trainer offers, so a service
 * shown here never opens an empty trainer list. A failed search keeps its
 * service: the trainer page reports the fault, rather than a service silently
 * vanishing.
 *
 * With a trainer already chosen, it is that trainer who has to be allowed.
 */
export async function matchServices(
  services: ApiService[],
  held: HeldAnswers,
  trainer?: { id: string; name: string },
): Promise<ApiService[]> {
  const { tiers, restrictIds } = held;
  if (tiers === null) return services;

  const fitting = services.filter((service) => inTiers(service.name, tiers));
  const offered = await Promise.all(
    fitting.map(async (service) => {
      const found = await searchProviders({
        serviceId: service.id,
        questionIds: restrictIds,
        // 48 is the most the API returns; the name keeps the list short.
        ...(trainer ? { q: trainer.name, limit: 48 } : { limit: 1 }),
      });
      if (found.error) return true;
      return trainer
        ? found.rows.some((row) => row.id === trainer.id)
        : found.rows.length > 0;
    }),
  );
  return fitting.filter((_, index) => offered[index]);
}
