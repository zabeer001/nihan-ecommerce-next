import type { EcommerceItem } from "./data-layer";

type Purchase = { reference: number; total_cents: number; status: string };
const pending = new Map<string, { receipt: Purchase; items: EcommerceItem[] }>();
const sent = new Set<string>();
const inFlight = new Set<string>();
let storefrontPixelId: string | undefined;

function flushPurchases() {
  if (typeof window === "undefined" || !storefrontPixelId || !window.fbq) return;
  for (const [id, { receipt, items }] of pending) {
    const pixelId = storefrontPixelId;
    const key = `nihan-meta-purchase-${pixelId}-${id}`;
    if (inFlight.has(key)) continue;
    const send = () => {
      let recorded = sent.has(key);
      try { recorded ||= localStorage.getItem(key) === "1"; } catch { /* Storage is optional. */ }
      // Preserve markers made before persistent deduplication was introduced.
      try { recorded ||= sessionStorage.getItem(key) === "1"; } catch { /* Storage is optional. */ }
      if (!recorded) {
        window.fbq!("trackSingle", pixelId, "Purchase", {
          currency: "BDT",
          value: receipt.total_cents / 100,
          order_id: id,
          ...(items.length ? {
            content_type: "product",
            content_ids: items.map(item => item.item_id),
            contents: items.map(item => ({ id: item.item_id, quantity: item.quantity, item_price: item.price })),
            num_items: items.reduce((total, item) => total + item.quantity, 0),
          } : {}),
        }, { eventID: `nihan-purchase-${id}` });
      }
      sent.add(key);
      try { localStorage.setItem(key, "1"); } catch { /* Fall back to session and memory. */ }
      try { sessionStorage.setItem(key, "1"); } catch { /* In-memory deduplication remains active. */ }
      pending.delete(id);
    };
    inFlight.add(key);
    const dispatch = () => {
      try { send(); } catch { /* A broken tag must never prevent confirmation. */ }
      finally { inFlight.delete(key); }
    };
    // Serialize the read/send/write across tabs; storage alone is not atomic.
    try {
      if (window.navigator?.locks) {
        void window.navigator.locks.request(key, dispatch).catch(() => { inFlight.delete(key); });
      } else dispatch();
    } catch { inFlight.delete(key); }
  }
}

// Only the store's global pixel receives sales, never unrelated product pixels.
export function configurePurchasePixel(pixelId: string) {
  if (!/^[0-9]{5,30}$/.test(pixelId)) return;
  storefrontPixelId = pixelId;
  flushPurchases();
}

export function metaPurchaseEvent(receipt: Purchase, items: EcommerceItem[]) {
  if (typeof window === "undefined") return;
  if (!Number.isSafeInteger(receipt.reference) || receipt.reference <= 0
    || !Number.isSafeInteger(receipt.total_cents) || receipt.total_cents < 0
    || receipt.status === "Cancelled") return;
  pending.set(String(receipt.reference), { receipt, items });
  // Keep confirmations until the asynchronous storefront pixel has initialized.
  flushPurchases();
}
