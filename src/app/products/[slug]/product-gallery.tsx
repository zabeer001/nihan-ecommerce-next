"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ecommerceEvent } from "../../data-layer";
import { ProductPrice } from "../../product-price";
import { AddToCartButton, VariationSelect } from "../../product-controls";
import { addToCart, MAX_QUANTITY } from "../../cart/cart-store";
import type { ProductPhoto, StorefrontProduct } from "../../catalog-api";

// Display-only label for the variant selector. Admin labels are often raw
// SKUs ("SKU-001", "SKU-OCEAN-BREEZE"); show the embedded scent name when
// there is one, otherwise a plain option number. The value/id sent to the
// cart never changes.
function friendlyVariantLabel(label: string, index: number) {
  const trimmed = label.trim();
  if (!/^SKU[-_]/i.test(trimmed)) return label;
  const words = trimmed.replace(/^SKU[-_]+/i, "").split(/[-_\s]+/)
    .filter(word => /^[A-Za-z]{3,}$/.test(word) && !/^(refill|bottle|pack)$/i.test(word));
  if (!words.length) return `Option ${index + 1}`;
  return words
    .map(word => word === word.toUpperCase() || word === word.toLowerCase()
      ? word[0].toUpperCase() + word.slice(1).toLowerCase()
      : word)
    .join(" ");
}

function Gallery({ photos, name, variantLabel }: { photos: ProductPhoto[]; name: string; variantLabel?: string }) {
  const [activePhoto, setActivePhoto] = useState(0);
  const photo = photos[activePhoto];
  const altFor = (index: number) =>
    `${name}${variantLabel ? ` – ${variantLabel}` : ""} photo ${index + 1}`;

  return (
    <div>
      <div className="catalog-gallery-main">
        {photo ? <Image src={photo.url} alt={altFor(activePhoto)} fill unoptimized /> : <p>No product photos yet.</p>}
      </div>
      {photos.length > 1 && (
        <div className="catalog-thumbnails" aria-label="Product photos" role="group">
          {photos.map(({ id, url }, index) => (
            <button key={id} type="button" aria-label={`View photo ${index + 1}`}
              aria-pressed={index === activePhoto} onClick={() => setActivePhoto(index)}>
              <Image src={url} alt={altFor(index)} fill unoptimized />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductGallery({ product, prices, shortDescription }: { product: StorefrontProduct; prices: string[]; shortDescription: ReactNode }) {
  const router = useRouter();
  const [selected, setSelected] = useState(() => Math.max(0, product.variants.findIndex(variant => variant.in_stock)));
  const [quantity, setQuantity] = useState("1");
  const [feedback, setFeedback] = useState<"added" | "limit" | null>(null);
  const variant = product.variants[selected];
  const viewed = useRef("");
  useEffect(() => {
    if (!variant) return;
    const key = `${product.slug}:${variant.id}`;
    if (viewed.current === key) return;
    viewed.current = key;
    ecommerceEvent("view_item", [{ item_id: String(variant.id), item_name: product.name,
      item_variant: product.has_variants ? variant.label : undefined, price: variant.price_cents / 100, quantity: 1 }]);
  }, [product.slug, product.name, product.has_variants, variant]);

  const photos = [...variant.images, ...product.images];
  const selectedLabel = product.has_variants ? friendlyVariantLabel(variant.label, selected) : "";
  const galleryVariantLabel = selectedLabel && !/^Option \d+$/.test(selectedLabel) ? selectedLabel : undefined;

  return (
    <div className="catalog-detail">
      <Gallery key={variant.id} photos={photos} name={product.name} variantLabel={galleryVariantLabel} />
      <div className="catalog-detail-info">
        <h1 className="category-title">{product.name}</h1>
        {shortDescription}
        {product.has_variants && (
          <label>
            Variant
            <VariationSelect value={selected} onChange={event => {
              setSelected(Number(event.target.value));
              setQuantity("1");
              setFeedback(null);
            }}>
              {product.variants.map(({ id, label, in_stock }, index) => (
                <option key={id} value={index}>{friendlyVariantLabel(label, index)}{in_stock ? "" : " (out of stock)"}</option>
              ))}
            </VariationSelect>
          </label>
        )}
        <p aria-live="polite"><ProductPrice price={variant.price_cents} original={variant.compare_at_price_cents} formattedPrice={prices[selected]} />{variant.in_stock && " · In stock"}</p>
        {variant.in_stock ? <>
          <form className="purchase-controls" onSubmit={event => {
            event.preventDefault();
            const added = addToCart({
              variant_id: variant.id, price_cents: variant.price_cents, quantity: Number(quantity), slug: product.slug,
              name: product.name, label: product.has_variants ? variant.label : "",
            });
            setFeedback(added ? "added" : "limit");
            const submitter = (event.nativeEvent as SubmitEvent).submitter;
            if (added && submitter?.getAttribute("value") === "buy") router.push("/cart");
          }}>
            <label>Quantity
              <input className="commerce-input" type="number" required min={1} max={MAX_QUANTITY}
                value={quantity} onChange={event => {
                  setQuantity(event.target.value);
                  setFeedback(null);
                }} />
            </label>
            <div className="product-purchase-buttons">
              <AddToCartButton type="submit" />
              <AddToCartButton type="submit" name="action" value="buy" className="product-buy-button">Buy now</AddToCartButton>
            </div>
          </form>
          <p role="status">
            {feedback === "added" && <>Added to cart. <Link className="commerce-secondary-link" href="/cart">View cart</Link></>}
            {feedback === "limit" && "The cart has reached its item or quantity limit."}
          </p>
        </> : <div className="purchase-controls">
          <button className="btn" type="button" disabled>Sold out</button>
          {product.variants.some(option => option.in_stock)
            ? <p className="commerce-muted">Choose an in-stock variant to continue.</p>
            : <Link className="btn fill" href="/products">Browse products</Link>}
        </div>}
      </div>
    </div>
  );
}
