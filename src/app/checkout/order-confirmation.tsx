"use client";

import Link from "next/link";
import { useState } from "react";
import type { Receipt } from "../cart/commerce-api";
import { OrderTotals } from "../cart/order-totals";
import { trackingHref } from "../my-orders/saved-orders";

export function Confirmation({ receipt, secret }: { receipt: Receipt; secret: string }) {
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");
  const trackPath = trackingHref(secret);

  async function copyLink() {
    const url = new URL(trackPath, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setLink(url);
    }
  }

  return (
    <div className="commerce-panel commerce-narrow">
      <h2>Order #{receipt.reference}</h2>
      <p>Your cash on delivery order was received. Save your private link to check its status.</p>
      <p><strong>Status</strong> {receipt.status}</p>
      {receipt.delivery_option_name && <p><strong>Delivery area</strong> {receipt.delivery_option_name}</p>}
      <OrderTotals totals={receipt} />
      <div className="commerce-actions confirmation-actions">
        <Link className="btn fill" href={trackPath} prefetch={false}>Track order</Link>
        <Link className="btn fill" href="/my-orders">My Orders</Link>
        <button type="button" className="btn fill" onClick={copyLink}>{copied ? "Link copied" : "Copy tracking link"}</button>
      </div>
      {link && <input className="commerce-input" readOnly value={link} aria-label="Private tracking link" onFocus={event => event.currentTarget.select()} />}
    </div>
  );
}

