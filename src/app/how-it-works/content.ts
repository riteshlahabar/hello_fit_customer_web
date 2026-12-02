/**
 * The three steps of HelloFit_How_It_Works_Desktop_Website.html, verbatim.
 *
 * They describe the real flow: search a provider (§5.5) → compare and pick one
 * (§5.6) → book, which the provider then accepts or rejects (§4.7). Static copy,
 * because §6.11 Content Management is not built.
 */

export interface Step {
  /** Drawn as the watermark numeral by `.step-card:after`. */
  number: string;
  icon: string;
  title: string;
  body: string;
  footer: string;
}

export const steps: Step[] = [
  {
    number: '01',
    icon: '⌕',
    title: 'Tell us what moves you',
    body: 'Explore fitness categories and look for the service that matches your goals.',
    footer: 'Explore what you enjoy',
  },
  {
    number: '02',
    icon: '♙',
    title: 'Choose your professional',
    body: 'Compare profiles, services, prices, and availability to find a good fit.',
    footer: 'Find your right fit',
  },
  {
    number: '03',
    icon: '◷',
    title: 'Book a time that works',
    body: 'Select your session details and follow the booking and payment steps.',
    footer: 'Make it happen',
  },
];
