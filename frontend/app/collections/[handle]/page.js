"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "../../../lib/api";
import { asProducts, mediaUrl, normalizeCollection } from "../../../lib/normalize";
import ProductCard from "../../../components/ProductCard";
import "../../collection-match.css";

const SORTS = [
  { value: "manual", label: "Featured", api: "manual" },
  { value: "most-relevant", label: "Most relevant", api: "manual" },
  { value: "best-selling", label: "Best selling", api: "bestselling" },
  { value: "title-ascending", label: "Alphabetically, A-Z", api: "manual" },
  { value: "title-descending", label: "Alphabetically, Z-A", api: "manual" },
  { value: "price-ascending", label: "Price, low to high", api: "price-asc" },
  { value: "price-descending", label: "Price, high to low", api: "price-desc" },
  { value: "created-ascending", label: "Date, old to new", api: "newest" },
  { value: "created-descending", label: "Date, new to old", api: "newest" },
];

function apiSort(sort) {
  return SORTS.find((item) => item.value === sort)?.api || "manual";
}

function plainText(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function presentProducts(list, sort) {
  const items = [...list];
  if (sort === "title-ascending") {
    items.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
  } else if (sort === "title-descending") {
    items.sort((a, b) => b.title.localeCompare(a.title, undefined, { sensitivity: "base" }));
  } else if (sort === "created-ascending") {
    items.reverse();
  }
  return items;
}

export default function CollectionPage() {
  const params = useParams();
  const handle = String(params.handle || "");
  const [collection, setCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState("title-ascending");
  const [status, setStatus] = useState("loading");
  const [productsStatus, setProductsStatus] = useState("loading");
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [availability, setAvailability] = useState("all");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [appliedPrice, setAppliedPrice] = useState({ min: "", max: "" });
  const fallbackRef = useRef([]);
  const productsOk = useRef(false);

  useEffect(() => {
    let cancel = false;
    productsOk.current = false;
    fallbackRef.current = [];
    setProducts([]);
    setFiltersOpen(false);
    setAvailability("all");
    setPriceMin("");
    setPriceMax("");
    setAppliedPrice({ min: "", max: "" });
    setStatus("loading");
    setProductsStatus("loading");
    setError("");
    (async () => {
      try {
        const data = await api(`/api/collections/${encodeURIComponent(handle)}`);
        const source = data.collection || data;
        const col = normalizeCollection(source) || {
          handle,
          title: data.title || handle,
          description: data.description || "",
          image: "",
        };
        const count = Number(source.productCount ?? source.product_count);
        if (Number.isFinite(count)) col.productCount = count;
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
    setProductsStatus("loading");
    (async () => {
      try {
        const data = await api(
          `/api/products?collection=${encodeURIComponent(handle)}&sort=${encodeURIComponent(apiSort(sort))}`
        );
        if (cancel) return;
        productsOk.current = true;
        setProducts(presentProducts(asProducts(data), sort));
        setProductsStatus("ready");
      } catch {
        if (cancel) return;
        if (!productsOk.current && fallbackRef.current.length) {
          setProducts(presentProducts(fallbackRef.current, sort));
        }
        setProductsStatus("ready");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [handle, sort]);

  const priced = useMemo(() => {
    const min = appliedPrice.min === "" ? null : Number(appliedPrice.min);
    const max = appliedPrice.max === "" ? null : Number(appliedPrice.max);
    return products.filter((product) => {
      const dollars = Number(product.priceCents || 0) / 100;
      if (min != null && Number.isFinite(min) && dollars < min) return false;
      if (max != null && Number.isFinite(max) && dollars > max) return false;
      if (availability === "out") return false;
      return true;
    });
  }, [products, appliedPrice, availability]);

  if (status === "missing") {
    return (
      <section className="orv-collection">
        <div className="orv-collection__inner orv-collection__missing">
          <p className="orv-collection__kicker">404</p>
          <h1>This collection is not on the shelf.</h1>
          <Link className="btn btn-light" href="/collections/all">Shop all fragrances</Link>
        </div>
      </section>
    );
  }

  const title = collection?.title || "Collection";
  const description = plainText(collection?.description);
  const image = collection?.image ? mediaUrl(collection.image) : "";
  const count = collection?.productCount ?? products.length;
  const countLabel = `${count} ${count === 1 ? "product" : "products"}`;
  const showSkeleton = (status === "loading" || productsStatus === "loading") && priced.length === 0;
  const showEmpty = !showSkeleton && status !== "loading" && priced.length === 0;
  const priceCeiling = products.reduce((max, product) => Math.max(max, Number(product.priceCents || 0) / 100), 0);

  return (
    <section className="orv-collection">
      {image ? (
        <div className="orv-collection__hero">
          <img src={image} alt="" />
        </div>
      ) : null}
      <div className="orv-collection__inner">
        <header className="orv-collection__head">
          <h1>{title}</h1>
          {description ? <p className="orv-collection__desc">{description}</p> : null}
          {status !== "loading" ? <p className="orv-collection__count">{countLabel}</p> : null}
          <div className="orv-collection__toolbar">
            <button
              type="button"
              className="orv-collection__tool"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              Filter +
            </button>
            <label className="orv-collection__sort">
              <span className="sr-only">Sort by</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORTS.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="orv-collection__filters" hidden={!filtersOpen}>
            <details className="orv-collection__filter-group" open>
              <summary>Availability</summary>
              <ul>
                <li>
                  <button type="button" aria-current={availability === "in" ? "true" : undefined} onClick={() => setAvailability(availability === "in" ? "all" : "in")}>
                    <span className="orv-collection__check" aria-hidden="true" />
                    In stock ({products.length})
                  </button>
                </li>
                <li>
                  <button type="button" aria-current={availability === "out" ? "true" : undefined} onClick={() => setAvailability(availability === "out" ? "all" : "out")}>
                    <span className="orv-collection__check" aria-hidden="true" />
                    Out of stock (0)
                  </button>
                </li>
              </ul>
            </details>
            <details className="orv-collection__filter-group" open>
              <summary>Price</summary>
              <form
                className="orv-collection__price-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setAppliedPrice({ min: priceMin, max: priceMax });
                }}
              >
                <label>
                  <span>Min</span>
                  <input type="number" min="0" placeholder="0" value={priceMin} onChange={(event) => setPriceMin(event.target.value)} />
                </label>
                <label>
                  <span>Max</span>
                  <input
                    type="number"
                    min="0"
                    placeholder={priceCeiling ? priceCeiling.toFixed(2) : ""}
                    value={priceMax}
                    onChange={(event) => setPriceMax(event.target.value)}
                  />
                </label>
                <button type="submit">Apply</button>
              </form>
            </details>
          </div>
        </header>
        {error ? <p className="form-error">{error}</p> : null}
        {showSkeleton ? (
          <div className="orv-collection__grid" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <div className="skel skel-card" key={n} />)}
          </div>
        ) : null}
        {showEmpty ? <p className="orv-collection__empty">No products found</p> : null}
        {!showSkeleton && priced.length > 0 ? (
          <div className="orv-collection__grid">
            {priced.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
