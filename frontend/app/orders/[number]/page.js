"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "../../../lib/api";
import { money } from "../../../lib/money";
import { normalizeOrder } from "../../../lib/normalize";

export default function OrderPage() {
  const params = useParams();
  const number = String(params.number || "");
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancel = false;
    const key = `orviane_order_${number}`;
    let cached = null;
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) cached = JSON.parse(raw);
    } catch {
      cached = null;
    }
    if (cached) setOrder(cached);
    (async () => {
      try {
        const data = await api(`/api/orders/${encodeURIComponent(number)}`);
        const next = normalizeOrder(data);
        if (!cancel && next) {
          setOrder(next);
          sessionStorage.setItem(key, JSON.stringify(next));
        }
        if (!cancel) setStatus("ready");
      } catch {
        if (!cancel) setStatus(cached ? "ready" : "missing");
      }
    })();
    document.title = `Order ${number} · ORVIANE`;
    return () => {
      cancel = true;
    };
  }, [number]);

  if (status === "loading" && !order) {
    return <div className="wrap page-pad"><p className="muted">Opening your order…</p></div>;
  }

  if (!order) {
    return (
      <div className="empty-page">
        <p className="eyebrow">Order</p>
        <h1>We could not find that order.</h1>
        <Link className="btn btn-light" href="/account">View account</Link>
      </div>
    );
  }

  return (
    <div className="wrap page-pad order-page">
      <p className="eyebrow">Thank you</p>
      <h1 className="display">Your order is confirmed.</h1>
      <p className="order-number">{order.number}</p>
      {order.email ? <p className="lede">A note is on its way to {order.email}.</p> : null}
      <div className="summary order-summary">
        <ul className="summary-lines">
          {(order.items || []).map((item) => (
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
        {order.subtotalCents != null && (
          <div className="subtotal"><span>Subtotal</span><span>{money(order.subtotalCents)}</span></div>
        )}
        {order.shippingCents != null && (
          <div className="subtotal"><span>Shipping</span><span>{order.shippingCents === 0 ? "Free" : money(order.shippingCents)}</span></div>
        )}
        {order.taxCents != null && (
          <div className="subtotal"><span>Tax</span><span>{money(order.taxCents)}</span></div>
        )}
        <div className="subtotal total">
          <span>Total</span>
          <strong>{money(order.totalCents)}</strong>
        </div>
      </div>
      <Link className="btn btn-ghost" href="/collections/all">Continue shopping</Link>
    </div>
  );
}
