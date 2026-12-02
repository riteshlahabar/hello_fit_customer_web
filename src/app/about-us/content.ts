/**
 * The copy of HelloFit_About_Us_Desktop_Website.html, verbatim.
 *
 * It is static on purpose: §6.11 Content Management is not built, so there is no
 * endpoint behind an About page. When one exists this file is what it replaces.
 */

export interface Value {
  number: string;
  title: string;
  body: string;
}

export const values: Value[] = [
  {
    number: '01',
    title: 'Fitness for Everyone',
    body: 'Make it easier to find a routine that works for different goals and lifestyles.',
  },
  {
    number: '02',
    title: 'Convenience',
    body: 'Discover services and manage sessions from one place.',
  },
  {
    number: '03',
    title: 'Trusted Connections',
    body: 'Help users explore trainer profiles and service information.',
  },
  {
    number: '04',
    title: 'Consistent Progress',
    body: 'Support healthy habits with goals and activity tracking.',
  },
];

export interface ServiceItem {
  icon: string;
  label: string;
}

export const serviceItems: ServiceItem[] = [
  { icon: '✦', label: 'Personal Training' },
  { icon: '◌', label: 'Yoga' },
  { icon: '↗', label: 'Fitness Classes' },
  { icon: '▤', label: 'Workout Plans' },
  { icon: '◷', label: 'Session Booking' },
  { icon: '⌁', label: 'Progress Tracking' },
];
