"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import Price from "./Price";
import { mediaUrl } from "../lib/normalize";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const href = `/products/${product.slug}`;
  const rating = Number(product.rating || 0).toFixed(1);

  const onAdd = async () => {
    setPending(true);
    setError("");
    try {
      await addItem({
        productSlug: product.slug,
        sizeMl: product.volumeMl,
        bundleQty: 1,
        quantity: 1,
      });
    } catch (err) {
      setError(err.message || "Could not add to cart.");
    } finally {
      setPending(false);
    }
  };

  return (
    <article className="pcard">
      <Link href={href} className="pcard-media">
        <img src={mediaUrl(product.image)} alt={product.title} />
      </Link>
      <div className="pcard-body">
        <p className="pcard-rating">
          <span className="stars" aria-hidden="true">★★★★★</span>
          <span>{rating}</span>
          <span className="review-count">| {product.reviewCount} Reviews</span>
        </p>
        <h3 className="pcard-title">
          <Link href={href}>{product.title}</Link>
        </h3>
        {product.tags?.length > 0 && (
          <ul className="tags">
            {product.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
        <Price cents={product.priceCents} compare={product.compareCents} />
        <button type="button" className="btn btn-light pcard-cta" onClick={onAdd} disabled={pending}>
          {pending ? "Adding…" : "Add to cart"}
        </button>
        {error ? <p className="form-error">{error}</p> : null}
      </div>
    </article>
  );
}
