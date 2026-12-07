"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { asProducts, mediaUrl } from "../lib/normalize";
import { money } from "../lib/money";
import { MENU } from "../lib/site";
import { useCart } from "./CartProvider";
import { IconBag, IconMenu, IconSearch, IconUser } from "./Icons";
import "../app/chrome-match.css";

export default function Header() {
  const {
    count,
    menuOpen,
    setMenuOpen,
    searchOpen,
    setSearchOpen,
    setCartOpen,
  } = useCart();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [wideSearch, setWideSearch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1200px)");
    const apply = () => setWideSearch(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const onPointer = (event) => {
      if (!event.target.closest(".site-header")) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setSearchError("");
      setSearching(false);
      return undefined;
    }
    const handle = setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const data = await api(`/api/search?q=${encodeURIComponent(q)}`);
        setResults(asProducts(data).slice(0, 8));
      } catch (error) {
        setResults([]);
        setSearchError(error.message || "Search is unavailable.");
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => clearTimeout(handle);
  }, [query]);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
  };

  const onQuery = (event) => {
    setQuery(event.target.value);
    setSearchOpen(true);
  };

  const renderResults = () => (
    <div className="search-results" aria-live="polite">
      {searching && <p className="muted">Searching…</p>}
      {searchError && <p className="form-error">{searchError}</p>}
      {!searching && query.trim() && results.length === 0 && !searchError && (
        <p className="muted">No matches in the collection.</p>
      )}
      {results.map((product) => (
        <Link
          key={product.slug}
          href={`/products/${product.slug}`}
          className="search-hit"
          onClick={closeSearch}
        >
          <img src={mediaUrl(product.image)} alt="" />
          <span>
            <strong>{product.title}</strong>
            <em>{money(product.priceCents)}</em>
          </span>
        </Link>
      ))}
    </div>
  );

  return (
    <header className="header site-header">
      <div className="header-bar">
        <div className="header-inner">
          <div className="header-left">
            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen(!menuOpen);
              }}
            >
              <IconMenu />
            </button>
            <Link href="/" className="wordmark-link" aria-label="ORVIANE home">
              <span className="wordmark">ORVIANE</span>
              <span className="header-tagline">Fine fragrance · United States</span>
            </Link>
            <nav className="header-nav" aria-label="Menu">
              <ul>
                {MENU.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="icon-row">
            <div className="header-search">
              <form className="header-search-inline" role="search" onSubmit={(event) => event.preventDefault()}>
                <IconSearch />
                <label className="sr-only" htmlFor="header-search-inline">Search</label>
                <input
                  id="header-search-inline"
                  type="search"
                  placeholder="Fragrance, notes, collection…"
                  value={query}
                  autoComplete="off"
                  onFocus={() => setSearchOpen(true)}
                  onChange={onQuery}
                />
              </form>
              {wideSearch && searchOpen && query.trim() ? (
                <div className="header-suggest">{renderResults()}</div>
              ) : null}
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="icon-btn search-toggle"
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(!searchOpen);
                }}
              >
                <IconSearch />
              </button>
              <Link href="/account" className="icon-btn" aria-label="Account">
                <IconUser />
              </Link>
              <button
                type="button"
                className="icon-btn cart-btn"
                aria-label={`Cart${count ? `, ${count} items` : ""}`}
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(false);
                  setCartOpen(true);
                }}
              >
                <IconBag />
                {count > 0 ? <span className="cart-badge">{count}</span> : null}
              </button>
            </div>
          </div>
        </div>
        <div className="header-rule" aria-hidden="true" />
      </div>

      {!wideSearch && searchOpen && (
        <div className="search-panel">
          <p className="search-label">Search the collection</p>
          <form className="search-form" role="search" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="site-search">Search</label>
            <input
              id="site-search"
              className="search-input"
              type="search"
              placeholder="Fragrance, notes, collection…"
              value={query}
              autoFocus
              autoComplete="off"
              onChange={onQuery}
            />
            <button type="submit" className="btn search-submit">Search</button>
          </form>
          {renderResults()}
        </div>
      )}

      {menuOpen && (
        <>
          <div className="overlay menu-overlay" onClick={() => setMenuOpen(false)} />
          <nav className="menu-drawer" aria-label="Menu">
            <div className="drawer-head">
              <Link href="/" className="drawer-logo" onClick={() => setMenuOpen(false)}>ORVIANE</Link>
              <button type="button" className="drawer-close" onClick={() => setMenuOpen(false)}>
                Close
              </button>
            </div>
            <ul className="menu-list">
              {MENU.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setMenuOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
