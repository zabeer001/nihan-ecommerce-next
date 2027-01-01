import Link from "next/link";
import { PolicyPage } from "../policy-page";
import { policyConfig } from "../policy-config";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Privacy Policy | NIHAN",
  description:
    "How NIHAN collects, uses and protects your personal information when you browse the store, place an order, or contact us.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      intro="This policy explains what information we collect, why, and the choices you have."
      currentPath="/privacy"
    >
      <h2>Information we collect</h2>
      <p>
        When you place an order, we collect the details needed to fulfil it — such as your
        name, mobile number, delivery address, and order contents. When you contact us, we
        collect the information you share in your message. Like most websites, we may also
        collect basic technical information (such as device and browser type and pages visited)
        through cookies and similar technologies to keep the store working and understand how
        it is used.
      </p>

      <h2>How we use your information</h2>
      <ul>
        <li>To process, confirm, deliver, and support your orders, including cash on delivery.</li>
        <li>To respond to your questions and handle returns or refunds.</li>
        <li>To prevent fraud and keep the store secure.</li>
        <li>To improve our products and website.</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>Who we share it with</h2>
      <p>
        We share only the information needed with the partners who help us run the store — for
        example, delivery couriers receive your name, address, and phone number so they can
        deliver your parcel and collect cash-on-delivery payment. Where we use analytics or
        advertising tools, they process technical usage data under their own privacy policies.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep order and customer information for {policyConfig.dataRetentionPeriod}, after
        which it is deleted or anonymised, unless we must keep it longer for legal, tax, or
        accounting reasons.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask us to access, correct, or delete the personal information we hold about
        you, subject to any legal obligation to retain it. To make a request,{" "}
        <Link href="/contact">contact us</Link> at {policyConfig.contactEmail} or{" "}
        {policyConfig.contactPhone}. You can also control cookies through your browser settings;
        blocking some cookies may affect how the store works.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy, we will post the updated version on this page and revise the
        date below. Our <Link href="/terms">terms of service</Link> explain the conditions for
        using the store and buying from us.
      </p>
    </PolicyPage>
  );
}
