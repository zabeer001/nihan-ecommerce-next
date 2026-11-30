"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { requestCommerce, type Receipt } from "../../../cart/commerce-api";
import { useConfirmedOrder } from "../../../checkout/confirmed-order";
import { Confirmation } from "../../../checkout/order-confirmation";
import { isTrackingSecret } from "../../../my-orders/saved-orders";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export function PlacedOrder({ reference }: { reference: string }) {
  const secret = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  const confirmedReceipt = useConfirmedOrder(reference, secret);
  const [refresh, setRefresh] = useState(0);
  const [state, setState] = useState<{ key: string; receipt?: Receipt; error?: string }>();
  const key = `${reference}:${secret}`;
  useEffect(() => {
    if (!isTrackingSecret(secret) || confirmedReceipt) return;
    const controller = new AbortController();
    requestCommerce<Receipt>("tracking", { tracking_secret: secret }, controller.signal)
      .then(result => {
        if (controller.signal.aborted) return;
        if (result.data && String(result.data.reference) === reference) setState({ key, receipt: result.data });
        else setState({ key, error: "Could not load this order confirmation. Please check your private link or try again." });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ key, error: "Could not load your confirmation. Please try again." });
      });
    return () => controller.abort();
  }, [secret, reference, key, refresh, confirmedReceipt]);

  if (secret === null) return <p role="status">Loading your confirmation…</p>;
  if (!isTrackingSecret(secret)) return <div className="commerce-panel commerce-narrow">
    <p>Use the private confirmation link provided after checkout to view your order.</p>
    <Link className="btn" href="/my-orders">My Orders</Link>
  </div>;
  if (confirmedReceipt) return <Confirmation receipt={confirmedReceipt} secret={secret} />;
  const current = state?.key === key ? state : undefined;
  if (!current) return <p role="status">Loading your confirmation…</p>;
  if (current.receipt) return <Confirmation receipt={current.receipt} secret={secret} />;
  return <div className="commerce-panel commerce-narrow">
    <p role="alert">{current.error}</p>
    <div className="commerce-actions">
      <button type="button" className="btn" onClick={() => { setState(undefined); setRefresh(count => count + 1); }}>Try again</button>
      <Link className="btn" href="/my-orders">My Orders</Link>
    </div>
  </div>;
}
