import Link from "next/link";
import { PolicyPage } from "../policy-page";
import { policyConfig } from "../policy-config";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Returns & Refunds | NIHAN",
  description:
    "NIHAN returns and refunds: how to report a damaged, defective or incorrect item, the return window and conditions, and when refunds are issued.",
  path: "/returns",
});

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns & Refunds"
      intro="If something arrives damaged, defective, or not what you ordered, we will put it right."
      currentPath="/returns"
    >
      <h2>Reporting a problem</h2>
      <p>
        Please <Link href="/contact">contact us</Link> {policyConfig.returnWindow} if your item
        arrives damaged, defective, or different from what you ordered. Share your order number
        and, where possible, a photo or short video of the issue — it helps us resolve things
        faster. You can find your order number on the{" "}
        <Link href="/track-order">track an order</Link> page.
      </p>

      <h2>Return conditions</h2>
      <p>{policyConfig.returnConditions}</p>
      <p>
        For hygiene and safety reasons, fragrance refills that have been opened or used may not
        be returnable unless they are defective — the conditions above state the exact rule
        that applies to your order.
      </p>

      <h2>Exchange or refund</h2>
      <p>
        Once we confirm the issue, we will offer a replacement or a refund, depending on stock
        and the nature of the problem. We will explain the return or pickup steps before you
        send anything back, so please wait for our instructions rather than shipping the item
        on your own.
      </p>

      <h2>Refund timing and method</h2>
      <ul>
        <li>Refund timing: {policyConfig.refundTiming}</li>
        <li>Refund method: {policyConfig.refundMethod}</li>
      </ul>
      <p>
        For cash-on-delivery orders, refunds are not handed back in cash by the courier; they
        are sent by the method above once the return is approved.
      </p>

      <h2>Delivery charges on returns</h2>
      <p>
        If the mistake is ours — a damaged, defective, or incorrect item — we will cover the
        reasonable cost of getting it back to us. See our{" "}
        <Link href="/delivery">delivery information</Link> for standard charges.
      </p>
    </PolicyPage>
  );
}
