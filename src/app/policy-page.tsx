import Link from "next/link";
import type { ReactNode } from "react";
import { policyConfig } from "./policy-config";
import { StorefrontPage } from "./storefront-page";

const policyLinks = [
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns & refunds" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/track-order", label: "Track an order" },
];

/**
 * Shared shell for the policy pages. Keeps one H1 per page and cross-links
 * every policy (plus order tracking) so no page is a dead end.
 * Business facts come from policy-config.ts — never hardcode them here.
 */
export function PolicyPage({
  title,
  intro,
  currentPath,
  children,
}: {
  title: string;
  intro?: string;
  currentPath: string;
  children: ReactNode;
}) {
  return (
    <StorefrontPage className="policy-page">
      <section aria-labelledby="policy-title">
        <div className="wrap">
          <div className="head">
            <h1 className="category-title" id="policy-title">{title}</h1>
            {intro && <p>{intro}</p>}
          </div>
          <div className="catalog-rich-text">
            {children}
            <hr />
            <p>Last updated: {policyConfig.policiesLastUpdated}</p>
            <nav aria-label="Policies and help">
              <ul>
                {policyLinks
                  .filter(link => link.href !== currentPath)
                  .map(link => (
                    <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                  ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>
    </StorefrontPage>
  );
}
