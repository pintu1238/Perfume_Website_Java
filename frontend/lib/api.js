import { getCartToken, setCartToken } from "./cart";
import { getToken } from "./auth";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

function captureCartToken(res, data) {
  if (typeof window === "undefined") return;
  const header = res.headers.get("x-cart-token") || res.headers.get("X-Cart-Token");
  const cartBodyToken = data?.items && data?.token ? data.token : null;
  const body =
    data?.cartToken ||
    data?.cart_token ||
    cartBodyToken ||
    data?.cart?.cartToken ||
    data?.cart?.cart_token ||
    data?.cart?.token ||
    null;
  const token = header || body;
  if (token) setCartToken(token);
}

function errorMessage(data, status) {
  if (!data) return `Request failed (${status})`;
  if (typeof data === "string") return data;
  if (typeof data.message === "string" && data.message) return data.message;
  if (typeof data.error === "string" && data.error) return data.error;
  if (typeof data.detail === "string" && data.detail) return data.detail;
  return `Request failed (${status})`;
}

export async function api(path, { method = "GET", body, auth = true, cart = true } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (typeof window !== "undefined") {
    if (auth) {
      const token = getToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    if (cart) {
      const cartToken = getCartToken();
      if (cartToken) headers["X-Cart-Token"] = cartToken;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  captureCartToken(res, data);
  if (!res.ok) {
    const err = new Error(errorMessage(data, res.status));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
