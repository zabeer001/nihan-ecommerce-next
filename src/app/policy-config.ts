/**
 * Single source of truth for business facts shown on the policy pages
 * (/delivery, /returns, /contact, /privacy, /terms).
 *
 * TODO (Zabeer / NIHAN owner): replace every placeholder below with the real
 * value before relying on these pages in production. The placeholders are
 * deliberately visible on the site so an unfilled value cannot be mistaken
 * for a real charge, phone number, or promise. Do not hardcode these facts
 * in the page components — edit them here only.
 */
export const policyConfig = {
  // Delivery
  deliveryChargeInsideDhaka: "[TODO: delivery charge inside Dhaka, e.g. ৳XX]",
  deliveryChargeOutsideDhaka: "[TODO: delivery charge outside Dhaka, e.g. ৳XX]",
  deliveryTimeInsideDhaka: "[TODO: delivery time inside Dhaka, e.g. X–Y working days]",
  deliveryTimeOutsideDhaka: "[TODO: delivery time outside Dhaka, e.g. X–Y working days]",
  orderProcessingTime: "[TODO: order processing / confirmation time, e.g. within X hours]",

  // Returns & refunds
  returnWindow: "[TODO: return window, e.g. within X days of delivery]",
  returnConditions:
    "[TODO: return conditions, e.g. unused/sealed state, original packaging, and which items are excluded]",
  refundTiming: "[TODO: refund timing after an approved return, e.g. within X working days]",
  refundMethod: "[TODO: refund method, e.g. bKash/Nagad/bank transfer or cash adjustment]",

  // Contact
  contactPhone: "[TODO: contact phone number]",
  contactEmail: "[TODO: contact email address]",
  contactAddress: "[TODO: business address]",
  contactHours: "[TODO: support hours, e.g. Sat–Thu, X AM – Y PM (Asia/Dhaka)]",

  // Privacy / legal
  dataRetentionPeriod: "[TODO: how long order/customer data is retained]",
  policiesLastUpdated: "[TODO: date these policies were last updated]",
} as const;
