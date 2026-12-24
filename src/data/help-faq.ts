// The Help page's questions, and the four the Contact page repeats.
//
// **Every answer must be true for HelloFit as it works today.** The base is the
// customer app's `support_faq.dart`; the rest was checked against the site and
// the API on 24-12-2026. When a feature lands (cancel, reschedule, an invoice
// PDF), its answer changes here in the same commit. "How is my personal data
// handled?" was left out: the Privacy Policy has no approved text yet.

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export interface FaqGroup {
  icon: string;
  title: string;
  items: Faq[];
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    icon: '▣',
    title: 'Bookings & Sessions',
    items: [
      {
        id: 'book',
        question: 'How do I book a trainer?',
        answer:
          'Choose a service, select a trainer, pick an available date and time, then pay to confirm your booking.',
      },
      {
        id: 'change',
        question: 'Can I change the date or time of my booking?',
        answer:
          'You cannot change it yourself yet. Contact us with your booking ID and our team will check what can be done.',
      },
      {
        id: 'cancel',
        question: 'How do I cancel a booking?',
        answer:
          'You cannot cancel a booking yourself yet. Contact us with your booking ID and our team will help you.',
      },
      {
        id: 'booking-id',
        question: 'Where can I find my booking ID?',
        answer:
          'You see it when your booking is confirmed, and with every booking in My Bookings. It starts with HF.',
      },
    ],
  },
  {
    icon: '₹',
    title: 'Payments & Refunds',
    items: [
      {
        id: 'methods',
        question: 'What payment methods can I use?',
        answer:
          'At checkout you can choose UPI, a credit or debit card, net banking or your HelloFit wallet balance.',
      },
      {
        id: 'refunds',
        question: 'How do refunds work?',
        answer:
          'The amount depends on who cancelled the session and how long before its start. The Refunds page in your account shows each refund and its status. For any question, contact us with your booking ID.',
      },
      {
        id: 'invoice',
        question: 'Where can I find my invoice?',
        answer:
          'Open Billing in your account. It lists the invoice number, date and amount for the bookings you have paid for.',
      },
    ],
  },
  {
    icon: '♙',
    title: 'Trainers & Sessions',
    items: [
      {
        id: 'choose',
        question: 'How do I choose the right trainer?',
        answer:
          'Open Find a Trainer and compare experience, ratings and services. A trainer’s profile also shows their reviews and available times.',
      },
      {
        id: 'online',
        question: 'Can I book an online session?',
        answer: 'No. Sessions take place at the address you choose when you book.',
      },
      {
        id: 'review',
        question: 'How do I leave a review?',
        answer:
          'After a session is completed, open Reviews in your account, choose the session, give your star ratings and write your feedback.',
      },
    ],
  },
  {
    icon: '⚙',
    title: 'Your Account',
    items: [
      {
        id: 'profile',
        question: 'How do I update my profile?',
        answer:
          'Open Profile in your account to change your name, email, date of birth, gender and address. Your mobile number cannot be changed there, because you log in with it.',
      },
      {
        id: 'login',
        question: 'Do I need a password to log in?',
        answer: 'No. Enter your mobile number and log in with the one-time code (OTP) sent to it.',
      },
    ],
  },
];

const ON_CONTACT_PAGE = ['change', 'invoice', 'refunds'];

export const CONTACT_FAQ: Faq[] = [
  ...FAQ_GROUPS.flatMap((group) => group.items).filter((faq) => ON_CONTACT_PAGE.includes(faq.id)),
  {
    id: 'after-sending',
    question: 'What happens after I send a message?',
    answer:
      'You get a message number. Our support team reads your message and can contact you on the mobile number or email you gave.',
  },
];

/** The groups with a match, holding only the matching questions. */
export function searchFaq(query: string): FaqGroup[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return FAQ_GROUPS;

  return FAQ_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((faq) => {
      const text = `${group.title} ${faq.question} ${faq.answer}`.toLowerCase();
      return words.every((word) => text.includes(word));
    }),
  })).filter((group) => group.items.length > 0);
}
