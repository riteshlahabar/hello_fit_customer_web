// What the booking confirmation says about the payment (26-12-2026).
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirmationText } from '../src/app/booking-confirmed/confirmation-text.ts';

const booking = (paymentStatus, status = 'CONFIRMED', payable = '944') =>
  ({ id: 'b', payable, paymentStatus, sessions: [{ status }] });
const refund = (amount, status = 'COMPLETED', mode = 'SOURCE', bookingId = 'b') =>
  ({ bookingId, amount, status, mode });

test('a paid booking is confirmed, and stays so when part of it is refunded', () => {
  const paid = confirmationText(booking('PAID'), []);
  assert.equal(paid.badge, '✓ Paid');
  assert.equal(paid.title, 'Booking confirmed!');
  assert.deepEqual(confirmationText(booking('PAID', 'CONFIRMED', '2832'), [refund(944)]), paid);
  assert.deepEqual(confirmationText(booking('PAID'), [refund(944, 'COMPLETED', 'SOURCE', 'z')]), paid);
});

test('an unpaid booking awaits its payment', () => {
  assert.equal(confirmationText(booking('UNPAID'), []).badge, 'Awaiting payment');
});

test('money that came too late and went back is refunded, not awaited', () => {
  const says = confirmationText(booking('FAILED', 'CANCELLED_BY_ADMIN'), [refund(944)]);
  assert.equal(says.badge, 'Refunded');
  assert.equal(says.totalLabel, 'Total paid');
  assert.equal(says.notice, 'Refunded · Slot released');
  assert.equal(says.noticeText, 'Returned to your original payment method. Please make a new booking.');
});

test('a cancelled and refunded booking is not confirmed', () => {
  const says = confirmationText(booking('PAID', 'CANCELLED_BY_CUSTOMER'), [refund(944, 'COMPLETED', 'WALLET')]);
  assert.equal(says.title, 'Booking created');
  assert.equal(says.lead, 'Cancelled by you.');
  assert.equal(says.notice, 'Refunded · Cancelled by you');
  assert.equal(says.noticeText, 'Credited to your HelloFit wallet.');
});

test('a refund on its way is not called refunded', () => {
  const says = confirmationText(booking('FAILED'), [refund(944, 'PROCESSING')]);
  assert.equal(says.badge, 'Refund: Being processed');
  assert.equal(confirmationText(booking('PAID'), [refund(500), refund(444, 'PENDING')]).badge, 'Refund: Awaiting review');
});

test('a failed refund does not hide the one that went through', () => {
  assert.equal(confirmationText(booking('FAILED'), [refund(944, 'FAILED')]).badge, 'Refund: Could not be processed');
  assert.equal(confirmationText(booking('FAILED'), [refund(944, 'FAILED'), refund(944)]).badge, 'Refunded');
});
