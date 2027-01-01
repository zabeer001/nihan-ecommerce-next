import Link from "next/link";
import { PolicyPage } from "../policy-page";
import { policyConfig } from "../policy-config";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Terms of Service | NIHAN",
  description:
    "The terms that apply when you use the NIHAN store and buy car fragrance products with cash on delivery in Bangladesh.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      intro="By using this store or placing an order, you agree to these terms."
      currentPath="/terms"
    >
      <h2>Products and pricing</h2>
      <p>
        We work to keep product descriptions, images, and prices accurate, but errors can
        happen. If a product is listed at an incorrect price or with incorrect information, we
        may cancel or decline the affected order and contact you to explain. Prices are shown
        in Bangladeshi taka (BDT); any delivery charge is shown at checkout before you confirm
        — see our <Link href="/delivery">delivery information</Link>.
      </p>

      <h2>Placing an order</h2>
      <p>
        Placing an order is an offer to buy. We may confirm your order by phone or message
        before dispatch, and we may decline or cancel an order if the product is out of stock,
        the delivery details cannot be verified, or we suspect fraud. Please make sure your
        name, mobile number, and delivery address are correct — we cannot be responsible for
        delays caused by incorrect details.
      </p>

      <h2>Payment</h2>
      <p>
        Cash on delivery is available: you pay when your parcel arrives. Where other payment
        methods are offered at checkout, payment is processed by the relevant provider under
        its own terms.
      </p>

      <h2>Delivery, returns and refunds</h2>
      <p>
        Delivery charges and times are described in our{" "}
        <Link href="/delivery">delivery information</Link>. If an item arrives damaged,
        defective, or incorrect, our <Link href="/returns">returns &amp; refunds</Link> policy
        explains the window ({policyConfig.returnWindow}), conditions, and refund timing.
        Nothing in these terms limits any rights you have under Bangladeshi consumer law.
      </p>

      <h2>Using the store</h2>
      <p>
        You agree to use this store lawfully and not to misuse it — for example, by placing
        false orders, attempting to disrupt the site, or copying its content or branding
        without permission. Product names, images, and site content belong to NIHAN or its
        licensors.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent permitted by law, our liability for any order is limited to the amount
        you paid for that order. This does not exclude liability that cannot be excluded under
        Bangladeshi law.
      </p>

      <h2>Governing law and contact</h2>
      <p>
        These terms are governed by the laws of Bangladesh. Questions about them can be sent
        via our <Link href="/contact">contact page</Link> ({policyConfig.contactEmail},{" "}
        {policyConfig.contactPhone}). See also our{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    </PolicyPage>
  );
}
