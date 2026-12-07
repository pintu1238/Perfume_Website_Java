"use client";

import Link from "next/link";
import { mediaUrl } from "../lib/normalize";
import { money } from "../lib/money";
import { useCart } from "./CartProvider";
import { IconClose } from "./Icons";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateItem, busyId, cartError } = useCart();

  if (!cartOpen) return null;

  return (
    <>
      <div className="overlay cart-overlay" onClick={() => setCartOpen(false)} />
      <aside className="drawer cart-drawer" role="dialog" aria-label="Cart">
        <div className="drawer-head">
          <h2>Cart</h2>
          <button type="button" className="icon-btn cart-close" aria-label="Close cart" onClick={() => setCartOpen(false)}>
            <IconClose />
          </button>
        </div>
        <div className="drawer-body">
          {cart.items.length === 0 ? (
            <p className="empty-copy">Your cart is empty.</p>
          ) : (
            <ul className="line-list">
              {cart.items.map((item) => (
                <li key={item.id} className="line">
                  <Link href={`/products/${item.productSlug}`} className="line-media" onClick={() => setCartOpen(false)}>
                    <img src={mediaUrl(item.image)} alt="" />
                  </Link>
                  <div className="line-copy">
                    <Link href={`/products/${item.productSlug}`} onClick={() => setCartOpen(false)}>
                      {item.title}
                    </Link>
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
                      <button
                        type="button"
                        className="text-btn"
                        disabled={busyId === item.id}
                        onClick={() => updateItem(item.id, 0)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="line-price">{money(item.lineTotalCents)}</p>
                </li>
              ))}
            </ul>
          )}
          {cartError ? <p className="form-error">{cartError}</p> : null}
        </div>
        <div className="drawer-foot">
          <div className="subtotal">
            <span>Subtotal</span>
            <strong>{money(cart.subtotalCents)}</strong>
          </div>
          <Link href="/cart" className="cart-view" onClick={() => setCartOpen(false)}>
            View cart
          </Link>
          <Link href="/checkout" className="btn cart-checkout" onClick={() => setCartOpen(false)}>
            Checkout
          </Link>
        </div>
      </aside>
    </>
  );
}
