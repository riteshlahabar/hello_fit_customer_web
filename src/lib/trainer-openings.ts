// Whether a trainer has a day the customer could book, at the address their
// booking would start with. The same `GET /slots/dates` the booking calendar
// reads, so a trainer called available here has a date to pick there.

import { getProvider } from './provider-profile';
import { getOpenDates } from './slots';

/** `unknown` when the API did not answer: not the same as "no days". */
export type Opening = 'open' | 'full' | 'unknown';

export async function trainerOpening(trainerId: string, addressId: string): Promise<Opening> {
  const provider = await getProvider(trainerId);
  if (!provider) return 'unknown';

  let answer: Opening = 'full';

  // One service with a free day is enough, so the rest are not asked.
  for (const service of provider.services) {
    const { dates, error } = await getOpenDates({
      serviceId: service.id,
      addressId,
      trainerId,
      packageId: '',
    });
    if (dates.length > 0) return 'open';
    if (error) answer = 'unknown';
  }

  return answer;
}
