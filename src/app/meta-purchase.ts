import type { EcommerceItem } from "./data-layer";

type Purchase = { reference: number; total_cents: number };
const pending = new Map<string, { receipt: Purchase; items: EcommerceItem[] }>();
const sent = new Set<string>();
let storefrontPixelId: string | undefined;

function flushPurchases() {
  if (typeof window === "undefined" || !storefrontPixelId || !window.fbq) return;
  for (const [id, { receipt, items }] of pending) {
    const key = `nihan-meta-purchase-${storefrontPixelId}-${id}`;
    try {
      let recorded = sent.has(key);
      try { recorded ||= sessionStorage.getItem(key) === "1"; } catch { /* Storage is optional. */ }
      if (!recorded) {
        window.fbq("trackSingle", storefrontPixelId, "Purchase", {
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
        sent.add(key);
        try { sessionStorage.setItem(key, "1"); } catch { /* In-memory deduplication remains active. */ }
      }
      pending.delete(id);
    } catch { /* A broken third-party tag must never prevent order confirmation. */ }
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
  pending.set(String(receipt.reference), { receipt, items });
  // Keep confirmations until the asynchronous storefront pixel has initialized.
  flushPurchases();
}
