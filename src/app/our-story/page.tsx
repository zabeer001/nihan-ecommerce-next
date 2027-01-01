import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import { getOurStory } from "../catalog-api";
import { pageMetadata, stripHtml } from "../seo";
import { StorefrontPage } from "../storefront-page";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getOurStory().catch(() => null);
  const metadata = pageMetadata({
    title: stripHtml(content?.meta_title)
      || (content?.title ? `${content.title} | NIHAN` : "Our Story | NIHAN"),
    description: stripHtml(content?.meta_description, 160)
      || stripHtml(content?.body, 160)
      || undefined,
    path: "/our-story/",
  });
  return content ? metadata : { ...metadata, robots: { index: false, follow: false } };
}

async function StoryContent() {
  const content = await getOurStory().catch(() => undefined);
  if (content === null) notFound();
  if (!content) return <div className="wrap"><p role="alert">Our story is temporarily unavailable. Please try again shortly.</p></div>;
  const quote = sanitizeHtml(content.quote, { allowedTags: ["em", "strong", "b", "i", "br"], allowedAttributes: {} });
  const body = sanitizeHtml(content.body, {
    allowedTags: sanitizeHtml.defaults.allowedTags,
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
  });
  return <div className="wrap">
    <div className="head"><h1 className="category-title" id="story-title">{content.title}</h1></div>
    <div className={`story${quote ? "" : " story-without-quote"}`}>
      {quote && <blockquote dangerouslySetInnerHTML={{ __html: quote }} />}
      <div className="catalog-rich-text" dangerouslySetInnerHTML={{ __html: body }} />
    </div>
  </div>;
}

export default function OurStoryPage() {
  return (
    <StorefrontPage className="our-story-page">
      <section className="split" aria-labelledby="story-title">
        <Suspense fallback={<div className="wrap"><p role="status">Loading our story…</p></div>}><StoryContent /></Suspense>
      </section>
    </StorefrontPage>
  );
}
