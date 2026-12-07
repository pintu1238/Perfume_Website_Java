"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { clearSession, getToken, getUser } from "../../lib/auth";
import { asOrders } from "../../lib/normalize";
import { money } from "../../lib/money";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/account/login");
      return;
    }
    setUser(getUser());
    let cancel = false;
    (async () => {
      try {
        const data = await api("/api/orders");
        if (!cancel) {
          setOrders(asOrders(data));
          setStatus("ready");
        }
      } catch (err) {
        if (cancel) return;
        if (err.status === 401) {
          clearSession();
          router.replace("/account/login");
          return;
        }
        setError(err.message || "Orders could not be loaded.");
        setStatus("ready");
      }
    })();
    document.title = "Account · ORVIANE";
    return () => {
      cancel = true;
    };
  }, [router]);

  const logout = () => {
    clearSession();
    router.push("/");
  };

  if (!user && status === "loading") {
    return <div className="wrap page-pad"><p className="muted">Opening your account…</p></div>;
  }

  return (
    <div className="wrap page-pad account-page">
      <p className="eyebrow">Account</p>
      <h1 className="display">{user?.name || "Your account"}</h1>
      {user?.email ? <p className="lede">{user.email}</p> : null}
      <button type="button" className="btn btn-ghost" onClick={logout}>Log out</button>
      <h2>Orders</h2>
      {status === "loading" ? <p className="muted">Loading orders…</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      {status === "ready" && orders.length === 0 && !error ? (
        <p className="muted">No orders yet. <Link href="/collections/all">Shop the collection</Link>.</p>
      ) : null}
      {orders.length > 0 && (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.number}>
              <Link href={`/orders/${order.number}`}>
                <strong>{order.number}</strong>
                <span>{order.status || "Confirmed"}</span>
                <em>{money(order.totalCents)}</em>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
