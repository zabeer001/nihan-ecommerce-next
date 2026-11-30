import { Suspense } from "react";
import { StorefrontPage } from "../../../storefront-page";
import { PlacedOrder } from "./order-placed";

export const metadata = {
  title: "Thank you for your order | NIHAN",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

async function Order({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return <PlacedOrder reference={reference} />;
}

export default function Page(props: { params: Promise<{ reference: string }> }) {
  return <StorefrontPage className="wrap commerce-page order-confirmation-page">
    <div className="head thank-you-heading">
      <span className="eyebrow">Order confirmation</span>
      <h1 className="category-title">Thank you for your order.</h1>
      <p>Your order has been placed. We’re getting it ready for you.</p>
    </div>
    <Suspense fallback={<p role="status">Loading your confirmation…</p>}>
      <Order {...props} />
    </Suspense>
  </StorefrontPage>;
}
