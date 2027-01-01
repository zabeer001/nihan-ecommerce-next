import Link from "next/link";
import { PolicyPage } from "../policy-page";
import { policyConfig } from "../policy-config";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Contact Us | NIHAN",
  description:
    "Contact NIHAN for help with orders, delivery, returns and product questions. Phone, email, address and support hours.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PolicyPage
      title="Contact Us"
      intro="Questions about an order, delivery, or a product? We are happy to help."
      currentPath="/contact"
    >
      <h2>How to reach us</h2>
      <ul>
        <li>Phone: {policyConfig.contactPhone}</li>
        <li>Email: {policyConfig.contactEmail}</li>
        <li>Address: {policyConfig.contactAddress}</li>
        <li>Support hours: {policyConfig.contactHours}</li>
      </ul>

      <h2>Before you contact us</h2>
      <p>
        For order questions, having your order number and the mobile number used at checkout
        ready helps us find your order quickly. You can also check the status yourself on the{" "}
        <Link href="/track-order">track an order</Link> page.
      </p>
      <p>
        Common answers are covered in our <Link href="/#faq">frequently asked questions</Link>,{" "}
        <Link href="/delivery">delivery information</Link>, and{" "}
        <Link href="/returns">returns &amp; refunds</Link> pages.
      </p>
    </PolicyPage>
  );
}
