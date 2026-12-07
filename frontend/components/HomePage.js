"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { asFaqs, asProducts } from "../lib/normalize";
import { ATELIER, DISCOVER, FEATURED_NOTES, HOME_EDITS, SALE_PICKS, VIDEOS } from "../lib/site";
import "../app/home-match.css";
import Accordion from "./Accordion";
import Countdown from "./Countdown";
import HScroll from "./HScroll";
import NewsletterForm from "./NewsletterForm";
import ProductCard from "./ProductCard";

const ATELIER_SPOTS = ["tl", "tr", "bl", "br"];

export default function HomePage() {
  const [bestsellers, setBestsellers] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const [best, faqData] = await Promise.allSettled([
          api("/api/products?collection=bestsellers"),
          api("/api/faqs"),
        ]);
        if (cancel) return;
        if (best.status === "fulfilled") setBestsellers(asProducts(best.value));
        if (faqData.status === "fulfilled") setFaqs(asFaqs(faqData.value));
        if (best.status === "rejected") {
          setError(best.reason?.message || "The collection could not be loaded.");
        }
      } catch (err) {
        if (!cancel) setError(err.message || "The collection could not be loaded.");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img src="/images/noire-hero-perfume-bottle-dark.jpg" alt="" />
        </div>
        <div className="hero-overlay" />
        <div className="hero-copy">
          <p className="eyebrow">The art of fragrance</p>
          <h1>Scent Is Your Signature.</h1>
          <p className="hero-sub">
            Discover distinctive fragrances crafted to leave a lasting impression.
          </p>
          <div className="hero-actions">
            <Link className="btn hero-btn hero-btn-primary" href="/collections/all">Shop fragrances</Link>
            <Link className="btn hero-btn hero-btn-ghost" href="/pages/our-story">Discover our world</Link>
          </div>
        </div>
      </section>

      <section className="home-best" aria-labelledby="home-bestsellers">
        <div className="home-best-inner">
          <h2 id="home-bestsellers">Bestsellers</h2>
          {loading ? <CardSkeletons /> : null}
          {!loading && error ? <p className="form-error">{error}</p> : null}
          {!loading && !error && bestsellers.length === 0 ? (
            <p className="muted">Bestsellers will appear here when the atelier is online.</p>
          ) : null}
          {bestsellers.length > 0 && (
            <div className="home-best-grid">
              {bestsellers.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="home-cats" aria-labelledby="home-collections">
        <div className="home-cats-bg" aria-hidden="true" />
        <div className="home-cats-scrim" aria-hidden="true" />
        <div className="home-cats-content">
          <div className="home-cats-head">
            <p className="eyebrow">Shop by collection</p>
            <h2 id="home-collections">Find Your Signature World.</h2>
            <p>
              From bold woody notes to luminous florals—explore curated edits for him, her, and everyone in between.
            </p>
          </div>
          <HScroll label="collections">
            {HOME_EDITS.map((collection) => (
              <article className="hscroll-item ctile" key={collection.handle}>
                <img src={collection.image} alt="" />
                <div className="ctile-shade" />
                <div className="ctile-body">
                  <h3>{collection.title}</h3>
                  <p>{collection.description}</p>
                  <Link className="ctile-cta" href={`/collections/${collection.handle}`}>Shop now</Link>
                </div>
              </article>
            ))}
          </HScroll>
        </div>
      </section>

      <section className="sale-pick" aria-labelledby="home-sale">
        <div className="sale-pick-outer">
          <p className="sale-pick-eyebrow">
            <span className="sale-pick-dot" aria-hidden="true" />
            Orviane season sale
          </p>
          <h2 id="home-sale">Pick your scent. Grab the deal.</h2>
          <p className="sale-pick-sub">
            Four house favourites at limited-time pricing — before the offer ends.
          </p>
          <div className="sale-pick-panel">
            <div className="sale-pick-grid">
              {SALE_PICKS.map((item) => (
                <Link key={item.slug} href={`/products/${item.slug}`} className="sale-pick-card">
                  <span className="sale-pick-frame">
                    <img src={item.image} alt={item.title} />
                  </span>
                  <p className="sale-pick-label">{item.title}</p>
                </Link>
              ))}
            </div>
            <Countdown label="Sale ends in" />
            <Link className="sale-pick-cta" href="/collections/all">Shop the sale →</Link>
          </div>
        </div>
      </section>

      <section className="atelier" aria-label="NOIRÉ perfume craftsmanship">
        <div className="atelier-media" aria-hidden="true">
          <img src="/images/noire-atelier-craft-v4.jpg" alt="" />
        </div>
        <div className="atelier-shade" />
        <div className="atelier-frame">
          {ATELIER.map((step, index) => (
            <article className={`atelier-item atelier-item-${ATELIER_SPOTS[index]}`} key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
          <p className="atelier-tagline">
            Slow by choice, <span className="atelier-arrow" aria-hidden="true">→</span> <em>precise by nature</em>
          </p>
        </div>
      </section>

      <section className="home-discover" aria-labelledby="home-discover-title">
        <h2 id="home-discover-title">Discover by category</h2>
        <HScroll label="categories" className="discover-rail">
          {DISCOVER.map((tile) => (
            <Link key={tile.handle} href={`/collections/${tile.handle}`} className="hscroll-item discover-card">
              <span className="discover-media">
                <img src={tile.image} alt="" />
              </span>
              <h3>{tile.label}</h3>
            </Link>
          ))}
        </HScroll>
      </section>

      <section className="featured">
        <div className="featured-media">
          <img src="/images/noire-product-unisex-editorial.jpg" alt="Noir Essence" />
        </div>
        <div className="featured-copy">
          <div className="featured-inner">
            <p className="eyebrow">Featured</p>
            <h2>Noir Essence</h2>
            <p className="featured-price">$95</p>
            <p className="featured-desc">
              A refined unisex composition with bright citrus, warm amber, and a soft musk trail.
            </p>
            <ul className="featured-notes">
              {FEATURED_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="campaign">
        <img src="/images/noire-collection-women-floral.jpg" alt="" />
        <div className="campaign-shade" />
        <div className="campaign-copy">
          <h2>Make Every Moment Memorable.</h2>
          <Link className="btn hero-btn hero-btn-primary" href="/collections/all">Find your fragrance</Link>
        </div>
      </section>

      <section className="home-news">
        <div className="home-news-inner">
          <div>
            <h2>A More Fragrant Inbox.</h2>
            <p>Discover new releases, fragrance stories, and exclusive offers.</p>
          </div>
          <NewsletterForm
            id="home-email"
            placeholder="you@email.com"
            button="Subscribe"
            buttonClassName="btn home-news-btn"
          />
        </div>
      </section>

      <section className="watch">
        <div className="watch-head">
          <p className="watch-kicker">
            <img src="/images/orviane-watch-shop-kicker.png" alt="" />
            Watch & shop
          </p>
          <h2>Scent in Motion</h2>
          <p>ORVIANE in motion — studio details, layered notes, and how we wear every evening.</p>
        </div>
        <HScroll label="videos">
          {VIDEOS.map((video) => (
            <Link key={video.src} href={video.href} className="hscroll-item watch-card">
              <span className="watch-media">
                <video muted loop playsInline autoPlay preload="metadata">
                  <source src={video.src} type="video/mp4" />
                </video>
                <span className="watch-shade" />
                <span className="watch-label">{video.label}</span>
              </span>
            </Link>
          ))}
        </HScroll>
      </section>

      <section className="faq-stage" aria-labelledby="home-faqs">
        <img className="faq-stage-bg" src="/images/orviane-faq-perfume.jpg" alt="" />
        <div className="faq-stage-shade" />
        <div className="faq-stage-copy">
          <h2 id="home-faqs">FAQs</h2>
          {loading ? <p className="muted">Loading questions…</p> : null}
          {!loading && faqs.length === 0 ? <p className="muted">Questions will appear here shortly.</p> : null}
          {faqs.length > 0 && (
            <Accordion
              items={faqs.map((faq) => ({ title: faq.q, body: faq.a }))}
              initial={-1}
            />
          )}
        </div>
      </section>
    </div>
  );
}

function CardSkeletons() {
  return (
    <div className="skel-row" aria-hidden="true">
      {[0, 1, 2, 3].map((n) => <div className="skel skel-card" key={n} />)}
    </div>
  );
}
