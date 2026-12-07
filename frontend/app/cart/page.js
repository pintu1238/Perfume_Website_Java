"use client";

import Link from "next/link";
import { mediaUrl } from "../../lib/normalize";
import { money } from "../../lib/money";
import { useCart } from "../../components/CartProvider";

export default function CartPage() {
  const { cart, ready, updateItem, busyId, cartError } = useCart();

  return (
    <div className="wrap page-pad cart-page">
      <p className="eyebrow">Bag</p>
      <h1 className="display">Your cart</h1>
      {!ready ? <p className="muted">Loading your bag…</p> : null}
      {ready && cart.items.length === 0 ? (
        <div className="empty-block">
          <p>Your cart is empty.</p>
          <Link className="btn btn-light" href="/collections/all">Shop fragrances</Link>
        </div>
      ) : null}
      {cart.items.length > 0 && (
        <div className="cart-layout">
          <ul className="line-list page-lines">
            {cart.items.map((item) => (
              <li key={item.id} className="line">
                <Link href={`/products/${item.productSlug}`} className="line-media">
                  <img src={mediaUrl(item.image)} alt="" />
                </Link>
                <div className="line-copy">
                  <Link href={`/products/${item.productSlug}`}>{item.title}</Link>
                  <p className="muted tiny">
                    {item.sizeMl ? `${item.sizeMl} ml` : "Standard"}
                    {item.bundleQty > 1 ? ` · Buy ${item.bundleQty}` : ""}
                  </p>
                  <div className="line-actions">
                    <div className="qty">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={busyId === item.id || item.quantity <= 1}
                        onClick={() => updateItem(item.id, item.quantity - 1)}
                      >
                        –
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={busyId === item.id}
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button type="button" className="text-btn" disabled={busyId === item.id} onClick={() => updateItem(item.id, 0)}>
                      Remove
                    </button>
                  </div>
                </div>
                <p className="line-price">{money(item.lineTotalCents)}</p>
              </li>
            ))}
          </ul>
          <aside className="summary">
            <h2>Summary</h2>
            <div className="subtotal">
              <span>Subtotal</span>
              <strong>{money(cart.subtotalCents)}</strong>
            </div>
            <p className="muted tiny">Shipping is chosen at checkout.</p>
            {cartError ? <p className="form-error">{cartError}</p> : null}
            <Link className="btn btn-light" href="/checkout">Checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
