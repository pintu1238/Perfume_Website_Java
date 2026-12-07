const TOKEN_KEY = "orviane_token";
const USER_KEY = "orviane_user";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function persistAuth(data) {
  if (!data || typeof data !== "object") return { token: null, user: null };
  const token = data.token || data.accessToken || data.jwt || data.access_token || null;
  const user = data.user || data.account || {
    name: data.name,
    email: data.email,
  };
  const cleanUser = user && (user.email || user.name) ? { name: user.name || "", email: user.email || "" } : null;
  setSession(token, cleanUser);
  return { token, user: cleanUser };
}
