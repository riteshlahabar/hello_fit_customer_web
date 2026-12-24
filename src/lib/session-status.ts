// What a session's status is called on the website. Read by Session Details
// and by the badge on the dashboard, so both use the same words.

export const STATUS_WORDS: Record<string, string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  CONFIRMED: 'Confirmed',
  ASSIGNED: 'Trainer assigned',
  EN_ROUTE: 'Trainer on the way',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED_BY_CUSTOMER: 'Cancelled by you',
  CANCELLED_BY_TEACHER: 'Cancelled by the trainer',
  CANCELLED_BY_ADMIN: 'Cancelled by HelloFit',
  NO_SHOW_CUSTOMER: 'Marked as no-show',
  NO_SHOW_TEACHER: 'Trainer did not attend',
  REASSIGNMENT_NEEDED: 'Finding another trainer',
  RESCHEDULE_REQUESTED: 'Reschedule requested',
};
