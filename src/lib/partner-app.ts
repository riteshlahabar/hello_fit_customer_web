/**
 * The trainer app's Play Store listing, behind the /become-a-partner button.
 *
 * Set `published` to true once the app is live on Google Play. Until then the
 * address answers 404, so the page shows a disabled "Coming soon" button.
 */
export const partnerApp: { playStoreUrl: string; published: boolean } = {
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.hellofit.trainerapp',
  published: false,
};
