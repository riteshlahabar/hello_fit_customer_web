// Which of a category's services the health answers allow — the customer
// app's rule (`category_services_provider.dart`), so both show the same list.

import type { HeldAnswers } from './booking-answers';
import type { ApiService } from './catalog';
import { searchProviders } from './providers';

/**
 * A service carries no tier field; the administrator names it
 * "Yoga – Premium Trainer". Keys are the API's `experienceOption` values.
 */
const TIER_WORD: Record<string, string> = {
  PT_UPTO_2Y: 'basic',
  PT_2Y_PLUS: 'standard',
  PT_SP_1Y_PLUS: 'premium',
  PT_SP_3Y_PLUS: 'elite',
};

/** A name with no tier word is not tiered, so a restricting answer hides it. */
function inTiers(name: string, tiers: string[]): boolean {
  const words = name.toLowerCase().split(/[^a-z]+/);
  return tiers.some((tier) => words.includes(TIER_WORD[tier]));
}

/**
 * With no restricting answer, every service. Otherwise those of an allowed
 * tier that at least one allowed trainer offers, so a service shown here
 * never opens an empty trainer list. A failed search keeps its service: the
 * trainer page reports the fault, rather than a service silently vanishing.
 */
export async function matchServices(
  services: ApiService[],
  held: HeldAnswers,
): Promise<ApiService[]> {
  const { tiers, restrictIds } = held;
  if (tiers === null) return services;

  const tiered = services.filter((service) => inTiers(service.name, tiers));
  const offered = await Promise.all(
    tiered.map(async (service) => {
      const found = await searchProviders({
        serviceId: service.id,
        questionIds: restrictIds,
        limit: 1,
      });
      return Boolean(found.error) || found.rows.length > 0;
    }),
  );
  return tiered.filter((_, index) => offered[index]);
}
