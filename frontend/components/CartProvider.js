"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "../lib/api";
import { clearCartToken } from "../lib/cart";
import { looksLikeCart, normalizeCart } from "../lib/normalize";

const CartContext = createContext(null);
const EMPTY = { items: [], subtotalCents: 0 };

export function CartProvider({ children }) {
  const pathname = usePathname();
  const [cart, setCart] = useState(EMPTY);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [cartError, setCartError] = useState("");
  const [ready, setReady] = useState(false);

  const apply = useCallback((data) => {
    if (looksLikeCart(data)) setCart(normalizeCart(data));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await api("/api/cart");
      if (looksLikeCart(data)) setCart(normalizeCart(data));
    } catch {
      /* Cart starts empty until the first add. */
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setReady(true));
  }, [refresh]);

  useEffect(() => {
    setCartOpen(false);
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setCartOpen(false);
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = cartOpen || menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, menuOpen]);

  const settle = useCallback(async (data) => {
    if (looksLikeCart(data)) apply(data);
    else await refresh();
  }, [apply, refresh]);

  const addItem = useCallback(async (payload) => {
    setCartError("");
    const data = await api("/api/cart/items", { method: "POST", body: payload });
    await settle(data);
    setMenuOpen(false);
    setSearchOpen(false);
    setCartOpen(true);
    return data;
  }, [settle]);

  const updateItem = useCallback(async (id, quantity) => {
    setCartError("");
    setBusyId(id);
    try {
      const data = quantity <= 0
        ? await api(`/api/cart/items/${encodeURIComponent(id)}`, { method: "DELETE" })
        : await api(`/api/cart/items/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: { quantity },
          });
      await settle(data);
    } catch (error) {
      setCartError(error.message || "Could not update the cart.");
      await refresh();
      throw error;
    } finally {
      setBusyId(null);
    }
  }, [refresh, settle]);

  const resetCart = useCallback(() => {
    clearCartToken();
    setCart(EMPTY);
  }, []);

  const count = cart.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const value = useMemo(() => ({
    cart,
    count,
    ready,
    cartOpen,
    setCartOpen,
    menuOpen,
    setMenuOpen,
    searchOpen,
    setSearchOpen,
    addItem,
    updateItem,
    refresh,
    resetCart,
    busyId,
    cartError,
  }), [
    cart, count, ready, cartOpen, menuOpen, searchOpen,
    addItem, updateItem, refresh, resetCart, busyId, cartError,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
