import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { configurePurchasePixel, metaPurchaseEvent } from '../src/app/meta-purchase.ts';

test('confirmed sales queue until pixel initialization, count each order, and deduplicate retries', () => {
  const events = [];
  const saved = new Map();
  globalThis.window = {};
  globalThis.localStorage = { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) };
  globalThis.sessionStorage = { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) };
  const items = [{ item_id: '12', item_name: 'Diffuser', price: 125.25, quantity: 2 }];
  const receipt = { reference: 501, total_cents: 33050, status: 'Pending' };
  metaPurchaseEvent(receipt, items);
  assert.equal(events.length, 0);
  window.fbq = (...args) => events.push(args);
  configurePurchasePixel('123456789');
  assert.deepEqual(events[0], ['trackSingle', '123456789', 'Purchase', {
    currency: 'BDT', value: 330.5, order_id: '501', content_type: 'product',
    content_ids: ['12'], contents: [{ id: '12', quantity: 2, item_price: 125.25 }], num_items: 2,
  }, { eventID: 'nihan-purchase-501' }]);
  metaPurchaseEvent(receipt, items);
  configurePurchasePixel('123456789');
  assert.equal(events.length, 1);
  // Recovery of an older checkout can lack analytics items and must still report the sale.
  metaPurchaseEvent({ reference: 502, total_cents: 80000, status: 'Pending' }, []);
  assert.equal(events.length, 2);
  assert.equal(events[1][3].value, 800);
  assert.notEqual(events[0][4].eventID, events[1][4].eventID);
  saved.set('nihan-meta-purchase-123456789-503', '1');
  metaPurchaseEvent({ reference: 503, total_cents: 10000, status: 'Pending' }, items);
  assert.equal(events.length, 2);

  globalThis.sessionStorage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  globalThis.localStorage = globalThis.sessionStorage;
  metaPurchaseEvent({ reference: 504, total_cents: 10000, status: 'Pending' }, items);
  metaPurchaseEvent({ reference: 504, total_cents: 10000, status: 'Pending' }, items);
  assert.equal(events.length, 3);
  window.fbq = () => { throw Error('broken tag'); };
  assert.doesNotThrow(() => metaPurchaseEvent({ reference: 505, total_cents: 10000, status: 'Pending' }, items));
  window.fbq = (...args) => events.push(args);
  configurePurchasePixel('123456789');
  assert.equal(events.length, 4);
  delete globalThis.window;
  assert.doesNotThrow(() => metaPurchaseEvent(receipt, items));
});

test('32 orders with 15 duplicate confirmations still send exactly 32 purchases across tabs and sessions', async () => {
  const saved = new Map();
  const events = [];
  globalThis.localStorage = { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) };
  globalThis.sessionStorage = { getItem: () => null, setItem() {} };
  let queue = Promise.resolve();
  globalThis.window = {
    fbq: (...args) => events.push(args),
    navigator: { locks: { request(_name, callback) {
      const next = queue.then(callback);
      queue = next.catch(() => {});
      return next;
    } } },
  };
  // Separate module instances simulate independent tabs sharing persistent storage.
  const first = await import('../src/app/meta-purchase.ts?tab=first');
  const second = await import('../src/app/meta-purchase.ts?tab=second');
  first.configurePurchasePixel('123456789');
  second.configurePurchasePixel('123456789');
  for (let reference = 1001; reference <= 1032; reference++) {
    const receipt = { reference, total_cents: 25000, status: 'Pending' };
    first.metaPurchaseEvent(receipt, []);
    if (reference <= 1015) second.metaPurchaseEvent(receipt, []);
  }
  await queue;
  await setImmediate();
  assert.equal(events.length, 32);
  assert.equal(new Set(events.map(args => args[4].eventID)).size, 32);

  const laterSession = await import('../src/app/meta-purchase.ts?tab=later-session');
  laterSession.configurePurchasePixel('123456789');
  laterSession.metaPurchaseEvent({ reference: 1001, total_cents: 25000, status: 'Pending' }, []);
  await queue;
  assert.equal(events.length, 32);
});

test('ignores invalid receipts and cancelled recovered orders, and migrates legacy session markers', async () => {
  const tracker = await import('../src/app/meta-purchase.ts?tab=validation');
  const events = [];
  const saved = new Map();
  globalThis.window = { fbq: (...args) => events.push(args) };
  globalThis.localStorage = { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) };
  globalThis.sessionStorage = { getItem: key => key.endsWith('-2001') ? '1' : null, setItem() {} };
  tracker.configurePurchasePixel('123456789');
  for (const receipt of [
    { reference: 0, total_cents: 10000, status: 'Pending' },
    { reference: 2002, total_cents: NaN, status: 'Pending' },
    { reference: 2003, total_cents: -1, status: 'Pending' },
    { reference: 2004, total_cents: 10000, status: 'Cancelled' },
    { reference: 2001, total_cents: 10000, status: 'Pending' },
  ]) tracker.metaPurchaseEvent(receipt, []);
  assert.equal(events.length, 0);
  assert.equal(saved.get('nihan-meta-purchase-123456789-2001'), '1');
});
