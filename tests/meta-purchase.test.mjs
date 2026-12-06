import assert from 'node:assert/strict';
import test from 'node:test';
import { configurePurchasePixel, metaPurchaseEvent } from '../src/app/meta-purchase.ts';

test('confirmed sales queue until pixel initialization, count each order, and deduplicate retries', () => {
  const events = [];
  const saved = new Map();
  globalThis.window = {};
  globalThis.sessionStorage = { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) };
  const items = [{ item_id: '12', item_name: 'Diffuser', price: 125.25, quantity: 2 }];
  const receipt = { reference: 501, total_cents: 33050 };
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
  metaPurchaseEvent({ reference: 502, total_cents: 80000 }, []);
  assert.equal(events.length, 2);
  assert.equal(events[1][3].value, 800);
  assert.notEqual(events[0][4].eventID, events[1][4].eventID);
  saved.set('nihan-meta-purchase-123456789-503', '1');
  metaPurchaseEvent({ reference: 503, total_cents: 10000 }, items);
  assert.equal(events.length, 2);

  globalThis.sessionStorage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  metaPurchaseEvent({ reference: 504, total_cents: 10000 }, items);
  metaPurchaseEvent({ reference: 504, total_cents: 10000 }, items);
  assert.equal(events.length, 3);
  window.fbq = () => { throw Error('broken tag'); };
  assert.doesNotThrow(() => metaPurchaseEvent({ reference: 505, total_cents: 10000 }, items));
  window.fbq = (...args) => events.push(args);
  configurePurchasePixel('123456789');
  assert.equal(events.length, 4);
  delete globalThis.window;
  assert.doesNotThrow(() => metaPurchaseEvent(receipt, items));
});
