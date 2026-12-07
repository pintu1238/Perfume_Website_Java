"use client";

import Link from "next/link";
import { FOOTER_CARE, FOOTER_SHOP, PAYMENTS } from "../lib/site";
import NewsletterForm from "./NewsletterForm";
import { PaymentIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Link href="/" className="footer-mark">ORVIANE</Link>
          <p className="footer-kicker">Fragrances</p>
          <p className="footer-blurb">
            Luxury eau de parfum, discovery sets, and layered signatures — boutique craft for every evening.
          </p>
        </div>
        <nav aria-label="Shop">
          <h3>Shop collections</h3>
          <ul>
            {FOOTER_SHOP.map((item) => (
              <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Customer care">
          <h3>Customer care</h3>
          <ul>
            {FOOTER_CARE.map((item) => (
              <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="footer-news">
          <h3>Join the ORVIANE list</h3>
          <p className="footer-blurb">Early access to new releases, restocks, and private offers. No spam, ever.</p>
          <NewsletterForm id="footer-email" placeholder="your@email.com" button="Join" compact />
        </div>
      </div>
      <div className="wrap footer-bottom">
        <ul className="pay-row">
          {PAYMENTS.map((name) => (
            <li key={name}><PaymentIcon name={name} /></li>
          ))}
        </ul>
        <p className="legal">© 2026. All rights reserved.</p>
      </div>
    </footer>
  );
}
