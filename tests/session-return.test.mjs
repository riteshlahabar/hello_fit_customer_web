// A login that ends in the middle of a booking: the same customer finds it
// again, and nobody else on the browser sees any of it.
// Run: node --import ./tests/resolve-src.mjs --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { emptyStores, tokensOf } from './browser-storage.mjs';
import { nextAfterLogin } from '../src/lib/after-login.ts';
import { heldAnswers, holdAnswers } from '../src/lib/booking-answers.ts';
import { afterLoginPath } from '../src/lib/category-flow.ts';
import { tokenStore } from '../src/lib/token-store.ts';
import { holdUnpaid, unpaidFor } from '../src/lib/unpaid-booking.ts';

const answers = { categoryId: 'yoga', values: { q1: true }, answers: [], restrictIds: ['q1'], tiers: null };
const choice = { serviceId: 's', packageId: 'p', addressId: 'a', sessionDate: '2026-12-30', fromMinute: 540, trainerId: 't' };
const unpaid = { bookingId: 'b1', coupon: '', quote: { payable: 810 } };
const CHECKOUT = '/checkout?service=s&package=p&address=a&date=2026-12-30&from=540&to=600&notes=bad+knee&trainer=t';
const search = `?expired=1&next=${encodeURIComponent(CHECKOUT)}`;

beforeEach(() => {
  tokenStore.clear();
  emptyStores();
  tokenStore.save(tokensOf('meera'));
  holdAnswers(answers);
  holdUnpaid(choice, unpaid);
});

test('the same customer gets everything back after an expiry', () => {
  tokenStore.expire();
  assert.equal(tokenStore.access, null);
  assert.equal(heldAnswers('yoga'), null, 'nobody is signed in');

  tokenStore.save(tokensOf('meera'));
  assert.deepEqual(heldAnswers('yoga'), answers);
  assert.deepEqual(unpaidFor(choice), unpaid);
  assert.equal(nextAfterLogin(search), CHECKOUT);
});

test('another customer gets nothing of theirs', () => {
  tokenStore.expire();
  tokenStore.save(tokensOf('nilesh'));
  assert.equal(heldAnswers('yoga'), null);
  assert.equal(unpaidFor(choice), null);
  assert.equal(sessionStorage.getItem('hf_booking_answers'), null, 'deleted, not only hidden');
  assert.equal(nextAfterLogin(search), '/booking?trainer=t&service=s&package=p');

  tokenStore.save(tokensOf('meera'));
  assert.equal(heldAnswers('yoga'), null);
});

test('a token swapped in another tab hides the answers too', () => {
  localStorage.setItem('hf_customer_access_token', tokensOf('nilesh').accessToken);
  assert.equal(heldAnswers('yoga'), null);
});

test('a refresh keeps them, a logout deletes them', () => {
  tokenStore.save(tokensOf('meera'));
  assert.deepEqual(heldAnswers('yoga'), answers);
  tokenStore.clear();
  tokenStore.save(tokensOf('meera'));
  assert.equal(heldAnswers('yoga'), null);
  assert.equal(unpaidFor(choice), null);
  assert.equal(nextAfterLogin(search), '/booking?trainer=t&service=s&package=p');
});

test('new answers are not paid for with an old booking', () => {
  holdAnswers({ ...answers, values: { q1: false } });
  assert.equal(unpaidFor(choice), null);
});

test('only this exact booking is retried', () => {
  for (const change of [{ fromMinute: 600 }, { packageId: 'x' }, { addressId: 'x' }, { sessionDate: '2026-12-31' }, { trainerId: '' }]) {
    assert.equal(unpaidFor({ ...choice, ...change }), null);
  }
});

test('the return address stays inside the site', () => {
  const next = (path) => afterLoginPath(`?next=${encodeURIComponent(path)}`);
  assert.equal(next('/booking?service=s&step=3'), '/booking?service=s&step=3');
  for (const bad of [
    'https://evil.test/booking', '//evil.test/booking', '/\\evil.test', '\\\\evil.test', 'javascript:alert(1)',
    '/booking/../../evil', '/booking.evil.test', '/checkout@evil.test', '/checkout/x', ' /booking', '/profile', '',
  ]) {
    assert.equal(next(bad), '/dashboard', bad);
  }
});
