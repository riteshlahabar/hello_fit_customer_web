import Link from 'next/link';

const CARDS = [
  {
    href: '/my-bookings',
    icon: '▣',
    title: 'Bookings & Sessions',
    text: 'See your upcoming sessions, booking IDs and booking history.',
    link: 'View bookings',
  },
  {
    href: '/billing',
    icon: '₹',
    title: 'Payments & Billing',
    text: 'See the invoices for the bookings you have paid for.',
    link: 'Billing history',
  },
  {
    href: '/profile',
    icon: '♙',
    title: 'Account & Profile',
    text: 'Update your personal details and your address.',
    link: 'Open profile',
  },
  {
    href: '/reviews',
    icon: '★',
    title: 'Reviews & Trainers',
    text: 'Rate your completed sessions and see your past reviews.',
    link: 'Open reviews',
  },
];

/** The four topic cards. Each opens a page that exists. */
export const QuickCards = () => (
  <section className="quick">
    {CARDS.map((card) => (
      <Link className="quickcard" href={card.href} key={card.href}>
        <div className="quickicon">{card.icon}</div>
        <h3>{card.title}</h3>
        <p>{card.text}</p>
        <span className="textlink">{card.link} →</span>
      </Link>
    ))}
  </section>
);
