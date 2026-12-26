// The booking survives the trip to checkout or the login page and back, and
// what came back is dropped when it no longer holds.
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backToBooking, bookingLink, readBookingLink } from '../src/app/booking/bookingLink.ts';
import { settleSlot, settleStep } from '../src/app/booking/settle.ts';

const row = (fromMinute) => ({ fromMinute, toMinute: fromMinute + 60, fromTime: '', toTime: '', availableInstructors: 0 });
const choices = {
  trainerId: 't', trainerFirst: true, serviceId: 's', packageId: 'p', categoryId: 'c', addressId: 'a',
  notes: 'ring & wait', date: '2026-12-30', slot: row(540), step: 3,
};
const read = (link) => readBookingLink(new URLSearchParams(link.split('?')[1] ?? ''));

test('every choice is in the link', () => {
  assert.deepEqual(read(bookingLink(choices)), choices);
});

test('an empty booking is the bare page', () => {
  assert.equal(bookingLink(read('/booking')), '/booking');
});

test('checkout goes back to the review step', () => {
  const back = read(backToBooking('service=s&package=p&address=a&date=2026-12-30&from=540&to=600&notes=ring+%26+wait&trainer=t&first=trainer&category=c'));
  assert.deepEqual(back, { ...choices, step: 4 });
  assert.equal(backToBooking(''), '/booking');
});

test('a link that makes no sense is not believed', () => {
  const odd = read('/booking?service=s&date=30-12-2026&from=540&to=600&step=9');
  assert.equal(odd.date, '');
  assert.equal(odd.slot, null);
  assert.equal(odd.step, 1);
  assert.equal(read('/booking?date=2026-12-30&from=600&to=540').slot, null);
  assert.equal(read('/booking?date=2026-12-30&from=-5&to=x').slot, null);
});

test('a time is kept only while it is offered', () => {
  const chosen = { date: '2026-12-30', slot: row(540) };
  const offer = { date: '2026-12-30', slots: [row(480), row(540)], ready: true };
  assert.equal(settleSlot(chosen, offer, false), offer.slots[1]);
  assert.equal(settleSlot(chosen, { ...offer, slots: [row(480)] }, false), null);
  assert.equal(settleSlot(chosen, { ...offer, date: '2026-12-31' }, false), null);
  assert.equal(settleSlot(chosen, { date: '', slots: [], ready: false }, false), chosen.slot);
});

test('a time held by their own unpaid booking is kept', () => {
  const chosen = { date: '2026-12-30', slot: row(540) };
  assert.equal(settleSlot(chosen, { date: '2026-12-30', slots: [], ready: true }, true), chosen.slot);
});

test('a step opens only when the ones before it still hold', () => {
  const draft = { serviceId: 's', packageId: 'p', addressId: 'a', date: '2026-12-30', hasSlot: true };
  const ready = { packages: true, times: true };
  assert.equal(settleStep(4, draft, ready), 4);
  assert.equal(settleStep(4, { ...draft, hasSlot: false }, ready), 3);
  assert.equal(settleStep(4, { ...draft, addressId: '' }, { packages: true, times: false }), 2);
  assert.equal(settleStep(4, { ...draft, packageId: '' }, ready), 1);
  assert.equal(settleStep(4, { ...draft, packageId: '', hasSlot: false }, { packages: false, times: false }), 4);
});
