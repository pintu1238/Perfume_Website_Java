"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../lib/api";
import { money } from "../../lib/money";
import { normalizeOrder } from "../../lib/normalize";
import { useCart } from "../../components/CartProvider";

const SHIPPING = {
  standard: { label: "Standard", detail: "3–6 business days" },
  express: { label: "Express", detail: "1–2 business days" },
};

function shippingCents(method, subtotalCents) {
  if (method === "express") return 1500;
  return (subtotalCents || 0) >= 7500 ? 0 : 800;
}

const EMPTY = {
  name: "",
  email: "",
  addressLine: "",
  city: "",
  region: "",
  postalCode: "",
  country: "United States",
  shippingMethod: "standard",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, ready, resetCart } = useCart();
  const [form, setForm] = useState(EMPTY);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const shipCents = shippingCents(form.shippingMethod, cart.subtotalCents);
  const estimated = (cart.subtotalCents || 0) + shipCents;

  const onSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const data = await api("/api/checkout", {
        method: "POST",
        body: {
          name: form.name,
          email: form.email,
          address: {
            line1: form.addressLine,
            city: form.city,
            region: form.region,
            postalCode: form.postalCode,
            country: form.country,
          },
          shippingMethod: form.shippingMethod,
        },
      });
      const order = normalizeOrder(data) || {
        number: String(data?.number || data?.orderNumber || ""),
        items: cart.items,
        subtotalCents: cart.subtotalCents,
        shippingCents: shipCents,
        totalCents: estimated,
        email: form.email,
        name: form.name,
      };
      if (!order.number) throw new Error("Checkout did not return an order number.");
      sessionStorage.setItem(`orviane_order_${order.number}`, JSON.stringify(order));
      resetCart();
      router.push(`/orders/${encodeURIComponent(order.number)}`);
    } catch (err) {
      setError(err.message || "Checkout could not be completed.");
      setPending(false);
    }
  };

  return (
    <div className="wrap page-pad">
      <p className="eyebrow">Checkout</p>
      <h1 className="display">Delivery</h1>
      {!ready ? <p className="muted">Preparing your bag…</p> : null}
      {ready && cart.items.length === 0 ? (
        <div className="empty-block">
          <p>Your cart is empty.</p>
          <Link className="btn btn-light" href="/collections/all">Shop fragrances</Link>
        </div>
      ) : null}
      {cart.items.length > 0 && (
        <form className="checkout-grid" onSubmit={onSubmit}>
          <div className="form-stack">
            <label className="field">
              <span>Name</span>
              <input required value={form.name} onChange={set("name")} autoComplete="name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input required type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            </label>
            <label className="field">
              <span>Address line</span>
              <input required value={form.addressLine} onChange={set("addressLine")} autoComplete="address-line1" />
            </label>
            <div className="field-row">
              <label className="field">
                <span>City</span>
                <input required value={form.city} onChange={set("city")} autoComplete="address-level2" />
              </label>
              <label className="field">
                <span>Region</span>
                <input required value={form.region} onChange={set("region")} autoComplete="address-level1" />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>Postal code</span>
                <input required value={form.postalCode} onChange={set("postalCode")} autoComplete="postal-code" />
              </label>
              <label className="field">
                <span>Country</span>
                <input required value={form.country} onChange={set("country")} autoComplete="country-name" />
              </label>
            </div>
            <fieldset className="ship-methods">
              <legend>Shipping method</legend>
              {Object.entries(SHIPPING).map(([key, option]) => (
                <label key={key} className={form.shippingMethod === key ? "bundle on" : "bundle"}>
                  <input
                    type="radio"
                    name="shippingMethod"
                    value={key}
                    checked={form.shippingMethod === key}
                    onChange={set("shippingMethod")}
                  />
                  <span className="bundle-name">{option.label}<small>{option.detail}</small></span>
                  <span className="price">{money(shippingCents(key, cart.subtotalCents)) === "$0.00" ? "Free" : money(shippingCents(key, cart.subtotalCents))}</span>
                </label>
              ))}
            </fieldset>
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="btn btn-light" disabled={pending}>
              {pending ? "Placing order…" : "Place order"}
            </button>
          </div>
          <aside className="summary">
            <h2>Summary</h2>
            <ul className="summary-lines">
              {cart.items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.title}
                    <small>
                      {item.quantity} × {item.sizeMl ? `${item.sizeMl} ml` : "bottle"}
                      {item.bundleQty > 1 ? ` · buy ${item.bundleQty}` : ""}
                    </small>
                  </span>
                  <strong>{money(item.lineTotalCents)}</strong>
                </li>
              ))}
            </ul>
            <div className="subtotal">
              <span>Subtotal</span>
              <span>{money(cart.subtotalCents)}</span>
            </div>
            <div className="subtotal">
              <span>Shipping</span>
              <span>{shipCents === 0 ? "Free" : money(shipCents)}</span>
            </div>
            <div className="subtotal total">
              <span>Estimated total</span>
              <strong>{money(estimated)}</strong>
            </div>
            <p className="muted tiny">Charged totals appear on your confirmation.</p>
          </aside>
        </form>
      )}
    </div>
  );
}
