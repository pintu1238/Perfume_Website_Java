"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "../../lib/api";
import { asProducts } from "../../lib/normalize";
import ProductCard from "../../components/ProductCard";

function SearchResults() {
  const params = useSearchParams();
  const q = (params.get("q") || "").trim();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!q) {
      setProducts([]);
      setStatus("idle");
      return undefined;
    }
    let cancel = false;
    setStatus("loading");
    (async () => {
      try {
        const data = await api(`/api/search?q=${encodeURIComponent(q)}`);
        if (!cancel) {
          setProducts(asProducts(data));
          setStatus("ready");
          document.title = `Search · ORVIANE`;
        }
      } catch (err) {
        if (!cancel) {
          setError(err.message || "Search is unavailable.");
          setStatus("error");
        }
      }
    })();
    return () => {
      cancel = true;
    };
  }, [q]);

  return (
    <div className="wrap page-pad">
      <p className="eyebrow">Search</p>
      <h1 className="display">{q ? `Results for “${q}”` : "Search the collection"}</h1>
      {!q && <p className="lede">Use the search icon to look through the house.</p>}
      {status === "loading" && <p className="muted">Searching…</p>}
      {error && <p className="form-error">{error}</p>}
      {status === "ready" && products.length === 0 && <p className="muted">No fragrances match that search.</p>}
      {products.length > 0 && (
        <>
          <p className="count">{products.length} fragrances</p>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="wrap page-pad"><p className="muted">Searching the collection…</p></div>}>
      <SearchResults />
    </Suspense>
  );
}
