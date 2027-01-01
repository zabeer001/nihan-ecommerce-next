import Link from "next/link";
import { PolicyPage } from "../policy-page";
import { policyConfig } from "../policy-config";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Delivery Information | NIHAN",
  description:
    "How NIHAN delivery works across Bangladesh: cash on delivery, delivery charges and times inside and outside Dhaka, and how to track your order.",
  path: "/delivery",
});

export default function DeliveryPage() {
  return (
    <PolicyPage
      title="Delivery Information"
      intro="NIHAN delivers across Bangladesh, with cash on delivery available."
      currentPath="/delivery"
    >
      <h2>Where we deliver</h2>
      <p>
        We deliver nationwide across Bangladesh. Please give a complete address and a reachable
        mobile number at checkout so the delivery partner can find you without delay.
      </p>

      <h2>Delivery charges</h2>
      <ul>
        <li>Inside Dhaka: {policyConfig.deliveryChargeInsideDhaka}</li>
        <li>Outside Dhaka: {policyConfig.deliveryChargeOutsideDhaka}</li>
      </ul>
      <p>The delivery charge for your order is shown at checkout before you confirm.</p>

      <h2>Delivery times</h2>
      <ul>
        <li>Order processing and confirmation: {policyConfig.orderProcessingTime}</li>
        <li>Inside Dhaka: {policyConfig.deliveryTimeInsideDhaka}</li>
        <li>Outside Dhaka: {policyConfig.deliveryTimeOutsideDhaka}</li>
      </ul>
      <p>
        Times can vary during public holidays, severe weather, or courier disruptions. If your
        order is delayed beyond the estimate, contact us and we will check on it for you.
      </p>

      <h2>Cash on delivery</h2>
      <p>
        With cash on delivery, you pay when your parcel arrives. Please keep the exact amount
        ready where possible, and keep your phone reachable on the delivery day — the courier
        will usually call before arriving.
      </p>

      <h2>Track your order</h2>
      <p>
        You can check the status of an order any time on our{" "}
        <Link href="/track-order">track an order</Link> page. If something arrives damaged or
        incorrect, see our <Link href="/returns">returns &amp; refunds</Link> page, or{" "}
        <Link href="/contact">contact us</Link> and we will help.
      </p>
    </PolicyPage>
  );
}
