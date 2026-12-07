"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "../lib/api";
import { asProducts, mediaUrl, normalizeProduct } from "../lib/normalize";
import { adjustedCents, bundleOffer, SIZE_STEPS } from "../lib/pricing";
import { CATALOG_SHOTS, PDP_ACCORDIONS, PDP_POINTS } from "../lib/site";
import { money } from "../lib/money";
import { IconBag } from "./Icons";
import { useCart } from "./CartProvider";
import "../app/pdp-match.css";

const TIERS = [
  { qty: 1, title: "Buy 1 Bottle", subtitle: "Starter — try your signature scent" },
  { qty: 2, title: "Buy 2 — Save More", subtitle: "Day + evening pair", ribbon: "Most popular" },
  { qty: 3, title: "Buy 3 Bottles", subtitle: "Full wardrobe of scent", per: "Lowest price per bottle", ribbon: "Best offer" },
];

const PAYMENTS = ["Amazon", "Amex", "Apple", "Diners", "Discover", "GPay", "Mastercard", "PayPal", "Shop", "Visa"];

const BENEFIT_ICONS = [
  <svg key="sun" viewBox="0 0 24 24" fill="none"><path d="M12 3v3M12 18v3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M3 12h3M18 12h3M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.6" /></svg>,
  <svg key="leaf" viewBox="0 0 24 24" fill="none"><path d="M12 20c6-4 8-8 8-12-4 0-8 2-8 2S8 8 4 8c0 4 2 8 8 12z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 20V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  <svg key="ml" viewBox="0 0 24 24" fill="none"><path d="M4 8h16M4 12h16M4 16h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M7 6l-3 2 3 2M17 14l3 2-3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  <svg key="star" viewBox="0 0 24 24" fill="none"><path d="M12 4l1.4 4.2H18l-3.5 2.6 1.3 4.2L12 12.6 8.2 15l1.3-4.2L6 8.2h4.6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  <svg key="gift" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M6 19c.8-3.2 3-5 6-5s5.2 1.8 6 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
];

const FEATURE_ICONS = [
  <svg key="oud" viewBox="0 0 24 24" fill="none"><path d="M5 17c2.2-5.2 4.4-7.8 7-7.8s4.8 2.6 7 7.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M7.5 14.5h9M8.5 12h7M9.5 9.5h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" /><path d="M12 6.5V9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /><circle cx="12" cy="5.5" r="1.2" fill="currentColor" /></svg>,
  <svg key="saffron" viewBox="0 0 24 24" fill="none"><path d="M9 19V11c0-2.2 1.4-4 3-4s3 1.8 3 4v8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" /><path d="M12 7V4.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" /><path d="M10 5.5 12 3l2 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8.5 13.5c1.2.6 2.3.6 3.5 0s2.3-.6 3.5 0" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" /></svg>,
  <svg key="rose" viewBox="0 0 24 24" fill="none"><path d="M12 8.5c2.8 0 5 2 5 4.6 0 2.2-1.6 4.1-3.8 4.7-.6.2-1.2.2-1.8.2h-1.6c-.6 0-1.2 0-1.8-.2-2.2-.6-3.8-2.5-3.8-4.7 0-2.6 2.2-4.6 5-4.6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><path d="M9.2 9.8c-.8-1.2-.2-2.6 1-2.9 1-.3 1.8.5 2.3 1.4M14.8 9.8c.8-1.2.2-2.6-1-2.9-1-.3-1.8.5-2.3 1.4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" /><path d="M12 17.2v3.3M10 20.5h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" /></svg>,
  <svg key="amber" viewBox="0 0 24 24" fill="none"><path d="M12 4.5c2.8 4.2 4.5 7.2 4.5 9.8a4.5 4.5 0 1 1-9 0c0-2.6 1.7-5.6 4.5-9.8z" fill="currentColor" opacity="0.92" /></svg>,
];

function galleryFor(product) {
  const shots = [product.image, ...CATALOG_SHOTS].filter(Boolean);
  const seen = new Set();
  return shots.filter((src) => {
    if (seen.has(src)) return false;
    seen.add(src);
    return true;
  });
}

function noteEntries(notes) {
  if (!notes) return [];
  if (typeof notes === "string") return [{ label: "Notes", text: notes }];
  return [
    notes.top && { label: "Top", text: notes.top },
    notes.heart && { label: "Heart", text: notes.heart },
    notes.base && { label: "Base", text: notes.base },
    notes.text && { label: "Notes", text: notes.text },
  ].filter(Boolean);
}

function Stars() {
  return (
    <span className="pdp-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 64 64">
          <path d="M32 8l7.4 15 16.6 2.4-12 11.7 2.8 16.5L32 46.8 17.2 53.6 20 37.1 8 25.4l16.6-2.4L32 8z" />
        </svg>
      ))}
    </span>
  );
}

function Check() {
  return (
    <svg className="pdp-check" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M18 34l10 10 18-22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function NavIcon({ dir }) {
  const src = dir === "prev" ? "/images/orviane-nav-next.png" : "/images/orviane-nav-prev.png";
  return <img className="pdp-nav-icon" src={src} alt="" width="20" height="20" />;
}

function edgeOf(el) {
  if (!el) return { start: true, end: true };
  return {
    start: el.scrollLeft <= 2,
    end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
  };
}

export default function ProductDetail() {
  const params = useParams();
  const slug = String(params.slug || "");
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [bundle, setBundle] = useState(2);
  const [size, setSize] = useState(100);
  const [pending, setPending] = useState(false);
  const [addError, setAddError] = useState("");
  const [showSticky, setShowSticky] = useState(false);
  const [thumbEdge, setThumbEdge] = useState({ start: true, end: false });
  const thumbsRef = useRef(null);
  const miniRef = useRef(null);
  const atcRef = useRef(null);

  useEffect(() => {
    let cancel = false;
    setStatus("loading");
    setIndex(0);
    setBundle(2);
    setSize(100);
    (async () => {
      try {
        const data = await api(`/api/products/${encodeURIComponent(slug)}`);
        const raw = data?.product || data;
        const next = normalizeProduct(raw);
        if (!next?.slug) throw Object.assign(new Error("Not found"), { status: 404 });
        let also = asProducts(next.related);
        if (!also.length && next.collections?.length) {
          const handle = next.collections.find((item) => item !== "all") || next.collections[0];
          try {
            const more = await api(`/api/products?collection=${encodeURIComponent(handle)}`);
            also = asProducts(more).filter((item) => item.slug !== next.slug).slice(0, 8);
          } catch {
            also = [];
          }
        }
        if (cancel) return;
        setProduct(next);
        setRelated(also.slice(0, 8));
        setStatus("ready");
        document.title = `${next.title} · ORVIANE`;
      } catch (err) {
        if (cancel) return;
        setError(err.message || "This fragrance could not be loaded.");
        setStatus(err.status === 404 ? "missing" : "error");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [slug]);

  const shots = useMemo(() => (product ? galleryFor(product) : []), [product]);
  const sized = product ? Number(product.volumeMl) === 100 : false;
  const sizeMl = sized ? size : product?.volumeMl;
  const sizePrice = product ? adjustedCents(product.priceCents, product.volumeMl, sizeMl) : 0;
  const sizeCompare = product?.compareCents
    ? adjustedCents(product.compareCents, product.volumeMl, sizeMl)
    : null;
  const offer = bundleOffer(sizePrice, sizeCompare, bundle);

  useEffect(() => {
    const el = atcRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => {
      setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [status, product]);

  useEffect(() => {
    setThumbEdge(edgeOf(thumbsRef.current));
  }, [shots.length, status]);

  const scrollStrip = (ref, dir) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("button, blockquote, a");
    const width = card ? card.getBoundingClientRect().width + 12 : 160;
    el.scrollBy({ left: dir * width, behavior: "smooth" });
  };

  const onAdd = async () => {
    if (!product) return;
    setPending(true);
    setAddError("");
    try {
      await addItem({
        productSlug: product.slug,
        sizeMl,
        bundleQty: bundle,
        quantity: 1,
      });
    } catch (err) {
      setAddError(err.message || "Could not add to bag.");
    } finally {
      setPending(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="pdp pdp-loading">
        <div className="pdp-buy">
          <div className="pdp-layout">
            <div className="skel pdp-skel-media" />
            <div className="skel pdp-skel-copy" />
          </div>
        </div>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="empty-page">
        <p className="eyebrow">Missing</p>
        <h1>This fragrance is not in the collection.</h1>
        <Link className="btn btn-light" href="/collections/all">Shop fragrances</Link>
      </div>
    );
  }

  if (status === "error" || !product) {
    return (
      <div className="empty-page">
        <p className="eyebrow">Unavailable</p>
        <h1>We could not open this fragrance.</h1>
        <p className="lede">{error}</p>
        <Link className="btn btn-light" href="/collections/all">Shop fragrances</Link>
      </div>
    );
  }

  const rating = Number(product.rating || 0).toFixed(1);
  const features = product.accords?.length
    ? product.accords.map((item) => ({ title: item.title, text: item.text }))
    : noteEntries(product.notes).map((item) => ({ title: item.label, text: item.text }));
  const also = [product, ...related.filter((item) => item.slug !== product.slug)].slice(0, 8);
  const reviews = product.reviews || [];
  const stickyMeta = bundle > 1
    ? `${rating} · Buy ${bundle} & save more today`
    : `${rating} · Loved by ORVIANE wearers`;

  return (
    <article className="pdp">
      <div className="pdp-buy">
        <div className="pdp-layout">
          <div className="pdp-media">
            <div className="pdp-pin">
              <div className="pdp-stage">
                <img src={mediaUrl(shots[index])} alt={product.title} />
              </div>
              {shots.length > 1 && (
                <div className="pdp-thumbs-row">
                  <button
                    type="button"
                    className="pdp-thumb-nav"
                    aria-label="Previous image"
                    disabled={thumbEdge.start}
                    onClick={() => scrollStrip(thumbsRef, -1)}
                  >
                    <NavIcon dir="prev" />
                  </button>
                  <div
                    className="pdp-thumbs"
                    role="tablist"
                    aria-label="Product gallery"
                    ref={thumbsRef}
                    onScroll={() => setThumbEdge(edgeOf(thumbsRef.current))}
                  >
                    {shots.map((src, i) => (
                      <button
                        type="button"
                        key={src}
                        className={i === index ? "pdp-thumb is-on" : "pdp-thumb"}
                        aria-label={`Load image ${i + 1}`}
                        aria-selected={i === index}
                        onClick={() => setIndex(i)}
                      >
                        <img src={mediaUrl(src)} alt="" />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="pdp-thumb-nav"
                    aria-label="Next image"
                    disabled={thumbEdge.end}
                    onClick={() => scrollStrip(thumbsRef, 1)}
                  >
                    <NavIcon dir="next" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pdp-copy">
            <p className="pdp-rating">
              <Stars />
              <span>{rating} · Loved by ORVIANE wearers</span>
            </p>
            <h1 className="pdp-title">{product.title}</h1>
            {product.tags?.length > 0 && (
              <ul className="pdp-tags">
                {product.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
            {product.description ? <p className="pdp-lead">{product.description}</p> : null}

            <ul className="pdp-benefits">
              {PDP_POINTS.map(([label, text], i) => (
                <li className="pdp-benefit" key={label}>
                  <span className="pdp-benefit-icon" aria-hidden="true">{BENEFIT_ICONS[i]}</span>
                  <span>
                    <strong>{label}</strong>
                    <span className="pdp-benefit-text">{text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <p className="pdp-urgency">
              <span className="pdp-urgency-dot" aria-hidden="true" />
              Low stock · 1,200+ bottles shipped this week
            </p>

            <div className="pdp-offer">
              <p className="pdp-offer-label">
                <span aria-hidden="true">◷</span>
                Limited Time Offer
              </p>
            </div>

            <div className="pdp-tiers" role="radiogroup" aria-label="Limited Time Offer">
              {TIERS.map((tier) => {
                const choice = bundleOffer(sizePrice, sizeCompare, tier.qty);
                const open = bundle === tier.qty;
                const showCompare = choice.compare != null && Number(choice.compare) > Number(choice.price);
                return (
                  <div className={open ? "pdp-tier is-open" : "pdp-tier"} key={tier.qty}>
                    {tier.ribbon ? <span className="pdp-tier-ribbon">{tier.ribbon}</span> : null}
                    <button
                      type="button"
                      className="pdp-tier-btn"
                      role="radio"
                      aria-checked={open}
                      aria-expanded={open}
                      onClick={() => setBundle(tier.qty)}
                    >
                      <span className="pdp-radio" aria-hidden="true" />
                      <span className="pdp-tier-body">
                        <span className="pdp-tier-main">
                          <strong className="pdp-tier-title">{tier.title}</strong>
                          <span className="pdp-tier-sub">{tier.subtitle}</span>
                          {tier.per ? <span className="pdp-tier-per">{tier.per}</span> : null}
                        </span>
                        <span className="pdp-tier-prices">
                          <strong className="pdp-tier-price">{money(choice.price)}</strong>
                          {showCompare ? <s className="pdp-tier-compare">{money(choice.compare)}</s> : null}
                        </span>
                      </span>
                    </button>
                    {open && sized && (
                      <div className="pdp-tier-panel">
                        {Array.from({ length: tier.qty }, (_, line) => (
                          <div className="pdp-line" key={line}>
                            <span className="pdp-line-index">#{line + 1}</span>
                            <div>
                              <p className="pdp-size-label">Size:</p>
                              <div className="pdp-size-row" role="listbox" aria-label={`Size item ${line + 1}`}>
                                {SIZE_STEPS.map((ml) => (
                                  <button
                                    type="button"
                                    key={ml}
                                    role="option"
                                    aria-selected={size === ml}
                                    className={size === ml ? "pdp-size is-on" : "pdp-size"}
                                    onClick={() => setSize(ml)}
                                  >
                                    {ml} ml
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button type="button" className="pdp-atc" ref={atcRef} onClick={onAdd} disabled={pending}>
              <span className="pdp-atc-icon" aria-hidden="true"><IconBag /></span>
              {pending ? "Adding…" : "Add to Bag"}
            </button>
            {addError ? <p className="pdp-error">{addError}</p> : null}
            <p className="pdp-trust">
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3.5" y="7" width="9" height="7" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
                <path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              Secure Checkout · 30-Day Returns
            </p>
            <ul className="pdp-pay">
              {PAYMENTS.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>

            <div className="pdp-accords">
              {PDP_ACCORDIONS.map((item) => (
                <details className="pdp-acc" key={item.title}>
                  <summary>{item.title}</summary>
                  <div className="pdp-acc-body"><p>{item.body}</p></div>
                </details>
              ))}
            </div>

            {reviews.length > 0 && (
              <div className="pdp-mini">
                <div className="pdp-mini-head">
                  <h2 className="pdp-mini-title">Real Days. Real Scent.</h2>
                  <div className="pdp-mini-nav">
                    <button type="button" aria-label="Previous reviews" onClick={() => scrollStrip(miniRef, -1)}>
                      <NavIcon dir="prev" />
                    </button>
                    <button type="button" aria-label="Next reviews" onClick={() => scrollStrip(miniRef, 1)}>
                      <NavIcon dir="next" />
                    </button>
                  </div>
                </div>
                <div className="pdp-mini-track" ref={miniRef}>
                  {reviews.map((review, i) => (
                    <blockquote className="pdp-mini-card" key={`${review.name}-${i}`}>
                      {review.image ? <img src={mediaUrl(review.image)} alt="" /> : null}
                      <Stars />
                      <p>{[review.title, review.body].filter(Boolean).join(" ")}</p>
                      <footer>
                        <cite>{review.name}{review.age ? `, ${review.age}` : ""}</cite>
                        <span><Check /> Verified buyer</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {features.length > 0 && (
        <section className="pdp-features" aria-label="How does it work">
          <div className="pdp-features-bg" aria-hidden="true">
            <img src="/images/noire-hero-perfume-bottle-dark.jpg" alt="" />
            <span />
          </div>
          <div className="pdp-features-inner">
            <h2>How does it work</h2>
            <div className="pdp-features-grid">
              {features.map((item, i) => (
                <article key={item.title || i}>
                  <span className="pdp-features-icon" aria-hidden="true">{FEATURE_ICONS[i % FEATURE_ICONS.length]}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <span className="pdp-features-btn">Learn More</span>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="pdp-reviews" aria-label="Reviews">
          <div className="pdp-reviews-inner">
            <header className="pdp-reviews-head">
              <p className="pdp-reviews-rated">
                <Stars />
                Rated {rating}/5 by thousands of ORVIANE wearers
              </p>
              <h2>Real Days. Real Scent.</h2>
              <ul className="pdp-reviews-trust">
                <li><Check /> 10,000+ verified reviews</li>
                <li><Check /> 30-day satisfaction guarantee</li>
                <li><Check /> Tracked worldwide shipping</li>
              </ul>
            </header>
            <ul className="pdp-reviews-grid">
              {reviews.map((review, i) => (
                <li key={`${review.name}-full-${i}`}>
                  {review.image ? (
                    <div className="pdp-reviews-media">
                      <img src={mediaUrl(review.image)} alt="" />
                    </div>
                  ) : null}
                  <div className="pdp-reviews-body">
                    <Stars />
                    <div className="pdp-reviews-text">
                      {review.title ? <p>{review.title}</p> : null}
                      {review.body ? <p>{review.body}</p> : null}
                    </div>
                    <div className="pdp-reviews-buyer">
                      <span>Buyer</span>
                      <strong>{review.name}{review.age ? `, ${review.age}` : ""}</strong>
                      <span className="pdp-verified">Verified Buyer</span>
                    </div>
                    <p className="pdp-reviews-purchase">
                      <Check />
                      <span className="pdp-verified">Verified purchase</span>
                      {review.weeksAgo != null && (
                        <span>
                          · {review.weeksAgo} {Number(review.weeksAgo) === 1 ? "week" : "weeks"} ago
                        </span>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {also.length > 0 && (
        <section className="pdp-related" aria-label="You May Also Like">
          <div className="pdp-related-inner">
            <h2>You May Also Like</h2>
            <ul className="pdp-related-grid">
              {also.map((item) => (
                <li key={item.slug}>
                  <Link href={`/products/${item.slug}`}>
                    <span className="pdp-related-media">
                      <img src={mediaUrl(item.image)} alt="" />
                    </span>
                    <span className="pdp-related-title">{item.title}</span>
                    <span className="pdp-related-price">{money(item.priceCents)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="pdp-confidence" aria-label="Shopping confidence">
        <ul>
          <li>
            <span className="pdp-confidence-bubble" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M3 7h11v8H3zM14 10h4l3 3v2h-7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="7" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.6" /><circle cx="17" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.6" /></svg>
            </span>
            <strong>Fast shipping</strong>
            <span>Tracked delivery to your door.</span>
          </li>
          <li>
            <span className="pdp-confidence-bubble" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.6" /><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </span>
            <strong>Secure payments</strong>
            <span>Encrypted checkout.</span>
          </li>
          <li>
            <span className="pdp-confidence-bubble" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M7 7h8a4 4 0 0 1 0 8H9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M10 12 7 15l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <strong>Easy returns</strong>
            <span>30-day satisfaction policy.</span>
          </li>
          <li>
            <span className="pdp-confidence-bubble" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M6 16.5c1.2-2.4 3-3.6 6-3.6s4.8 1.2 6 3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><circle cx="12" cy="8" r="2.6" stroke="currentColor" strokeWidth="1.6" /><path d="M5 6.5h2.2M16.8 6.5H19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </span>
            <strong>24/7 Support</strong>
            <span>A real person replies within a day.</span>
          </li>
        </ul>
      </section>

      <div className={showSticky ? "pdp-sticky is-on" : "pdp-sticky"}>
        <div className="pdp-sticky-inner">
          <div>
            <p className="pdp-sticky-title">{product.title}</p>
            <p className="pdp-sticky-meta">{stickyMeta}</p>
          </div>
          <button type="button" onClick={onAdd} disabled={pending}>
            {pending ? "Adding…" : "Add to Bag"}
          </button>
        </div>
      </div>
    </article>
  );
}
