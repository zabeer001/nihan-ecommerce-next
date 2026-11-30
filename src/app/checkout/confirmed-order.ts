"use client";

import { useSyncExternalStore } from "react";
import type { Receipt } from "../cart/commerce-api";

let confirmed: { secret: string; receipt: Receipt } | undefined;
const listeners = new Set<() => void>();

export function rememberConfirmation(receipt: Receipt, secret: string) {
  confirmed = { receipt, secret };
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useConfirmedOrder(reference: string, secret: string | null) {
  return useSyncExternalStore(subscribe,
    () => confirmed?.secret === secret && String(confirmed.receipt.reference) === reference ? confirmed.receipt : undefined,
    () => undefined);
}
