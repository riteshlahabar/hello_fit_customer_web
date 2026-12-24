// The home page's customer reviews (client, 24-12-2026): real ones, each
// ticked by an admin in Reviews → Customer Reviews. `GET /content/home-reviews`
// sends the newest tick first and only these four fields.

import { apiGet } from './api';

export interface HomeReview {
  rating: number;
  text: string;
  firstName: string;
  serviceName: string;
}

/** The home banner's 60 seconds, so a tick or an untick shows in a minute. */
const REVALIDATE = 60;

/** Empty when there are none or the API is down; the section is then left out. */
export async function getHomeReviews(): Promise<HomeReview[]> {
  const live = await apiGet<HomeReview[]>('/content/home-reviews', {
    revalidate: REVALIDATE,
  });
  return Array.isArray(live) ? live : [];
}
