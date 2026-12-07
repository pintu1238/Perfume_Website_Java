const KEY = "orviane_cart";

export function getCartToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function setCartToken(token) {
  if (typeof window === "undefined" || !token) return;
  localStorage.setItem(KEY, String(token));
}

export function clearCartToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}
