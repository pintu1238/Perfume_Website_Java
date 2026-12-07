"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "../../../lib/api";
import { asProducts, mediaUrl, normalizeCollection } from "../../../lib/normalize";
import ProductCard from "../../../components/ProductCard";

export default function CollectionPage() {
  const params = useParams();
  const handle = String(params.handle || "");
  const [collection, setCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState("bestselling");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const fallbackRef = useRef([]);
  const productsOk = useRef(false);

  useEffect(() => {
    let cancel = false;
    productsOk.current = false;
    fallbackRef.current = [];
    setProducts([]);
    setStatus("loading");
    (async () => {
      try {
        const data = await api(`/api/collections/${encodeURIComponent(handle)}`);
        const col = normalizeCollection(data.collection || data) || {
          handle,
          title: data.title || handle,
          description: data.description || "",
          image: "",
        };
        const embedded = asProducts(data);
        if (cancel) return;
        fallbackRef.current = embedded;
        setCollection(col);
        if (!productsOk.current && embedded.length) setProducts(embedded);
        setStatus("ready");
        document.title = `${col.title} · ORVIANE`;
      } catch (err) {
        if (cancel) return;
        if (err.status === 404) {
          setStatus("missing");
          return;
        }
        setError(err.message || "This collection could not be loaded.");
        setStatus("error");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [handle]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const data = await api(`/api/products?collection=${encodeURIComponent(handle)}&sort=${encodeURIComponent(sort)}`);
        if (cancel) return;
        productsOk.current = true;
        setProducts(asProducts(data));
      } catch {
        if (!cancel && !productsOk.current && fallbackRef.current.length) {
          setProducts(fallbackRef.current);
        }
      }
    })();
    return () => {
      cancel = true;
    };
  }, [handle, sort]);

  if (status === "missing") {
    return (
      <div className="empty-page">
        <p className="eyebrow">404</p>
        <h1>This collection is not on the shelf.</h1>
        <Link className="btn btn-light" href="/collections/all">Shop all fragrances</Link>
      </div>
    );
  }

  const title = collection?.title || "Collection";
  const image = collection?.image ? mediaUrl(collection.image) : "";

  return (
    <div className="collection-page">
      <header className={image ? "coll-hero has-image" : "coll-hero"} style={image ? { backgroundImage: `url(${image})` } : undefined}>
        <div className="coll-hero-shade">
          <div className="wrap">
            <p className="eyebrow">Collection</p>
            <h1>{title}</h1>
            {collection?.description ? <p className="lede">{collection.description}</p> : null}
            <p className="count">{status === "loading" ? "Loading the edit…" : `${products.length} fragrances`}</p>
          </div>
        </div>
      </header>
      <div className="wrap page-pad">
        <div className="toolbar">
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="bestselling">Bestselling</option>
              <option value="newest">Newest</option>
              <option value="price">Price</option>
            </select>
          </label>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        {status === "loading" ? (
          <div className="product-grid">
            {[0, 1, 2, 3].map((n) => <div className="skel skel-card" key={n} />)}
          </div>
        ) : null}
        {status !== "loading" && products.length === 0 ? (
          <p className="muted">No fragrances in this edit yet.</p>
        ) : null}
        {products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
