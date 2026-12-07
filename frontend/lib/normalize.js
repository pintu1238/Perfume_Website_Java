export function asList(data, keys) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(data[key])) return data[key];
  }
  if (data.data && data.data !== data) return asList(data.data, keys);
  if (data.collection && data.collection !== data) {
    const nested = asList(data.collection, keys);
    if (nested.length) return nested;
  }
  return [];
}

function num(value) {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function toCents(value) {
  const n = num(value);
  if (n == null) return null;
  return Math.round(n);
}

function priceToCents(source) {
  if (!source || typeof source !== "object") return 0;
  if (source.priceCents != null) return toCents(source.priceCents) || 0;
  if (source.price_cents != null) return toCents(source.price_cents) || 0;
  if (source.unitPriceCents != null) return toCents(source.unitPriceCents) || 0;
  if (source.unit_price_cents != null) return toCents(source.unit_price_cents) || 0;
  if (source.price == null) return 0;
  const n = num(source.price);
  if (n == null) return 0;
  if (!Number.isInteger(n) || Math.abs(n) < 500) {
    if (String(source.price).includes(".") || Math.abs(n) < 500) return Math.round(n * 100);
  }
  return Math.round(n);
}

function compareToCents(source) {
  if (!source || typeof source !== "object") return null;
  const raw =
    source.compareCents ??
    source.compare_cents ??
    source.compareAtCents ??
    source.compare_at_cents ??
    source.comparePriceCents ??
    null;
  if (raw != null) return toCents(raw);
  return null;
}

export function imageOf(source) {
  if (!source) return "";
  if (typeof source === "string") return source;
  const raw =
    source.image ||
    source.imageUrl ||
    source.image_url ||
    source.thumbnail ||
    source.src ||
    source.url ||
    source.filename ||
    (Array.isArray(source.images) ? source.images[0] : "");
  if (!raw) return "";
  if (typeof raw === "string") return raw;
  return raw.url || raw.src || raw.filename || raw.file || "";
}

export function mediaUrl(src) {
  const value = imageOf(src);
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://") || value.startsWith("/")) return value;
  return `/images/${value}`;
}

export function normalizeProduct(p) {
  if (!p || typeof p !== "object") return null;
  const notes = p.notes && typeof p.notes === "object" ? p.notes : p.notes ? { text: String(p.notes) } : {};
  const accords = Array.isArray(p.accords)
    ? p.accords.map((a) => ({
        title: a.title || a.name || "",
        text: a.text || a.description || a.body || "",
      }))
    : [];
  const reviews = Array.isArray(p.reviews) ? p.reviews : [];
  return {
    slug: String(p.slug || p.handle || p.id || ""),
    title: p.title || p.name || "Fragrance",
    shortName: p.shortName || p.short_name || p.title || p.name || "Fragrance",
    priceCents: priceToCents(p),
    compareCents: compareToCents(p),
    image: imageOf(p),
    rating: num(p.rating) ?? 0,
    reviewCount: num(p.reviewCount ?? p.review_count) ?? reviews.length ?? 0,
    tags: Array.isArray(p.tags) ? p.tags : [],
    collections: Array.isArray(p.collections) ? p.collections : [],
    gender: p.gender || "",
    volumeMl: num(p.volumeMl ?? p.volume_ml ?? p.volume) ?? 100,
    description: p.description || "",
    notes,
    accords,
    reviews,
    related: p.related || p.relatedProducts || p.youMayAlsoLike || [],
  };
}

export function asProducts(data) {
  return asList(data, ["products", "items", "content", "results"]).map(normalizeProduct).filter((p) => p && p.slug);
}

export function normalizeCollection(c) {
  if (!c || typeof c !== "object" || Array.isArray(c)) return null;
  const handle = c.handle || c.slug;
  if (!handle) return null;
  return {
    handle: String(handle),
    title: c.title || c.name || handle,
    description: c.description || "",
    image: imageOf(c),
  };
}

export function asCollections(data) {
  const list = asList(data, ["collections", "items", "content"]);
  return list.map(normalizeCollection).filter(Boolean);
}

export function normalizeFaq(f) {
  if (!f) return null;
  const q = f.q || f.question || f.title;
  const a = f.a || f.answer || f.body;
  if (!q) return null;
  return { q, a: a || "" };
}

export function asFaqs(data) {
  return asList(data, ["faqs", "items", "content"]).map(normalizeFaq).filter(Boolean);
}

export function normalizePage(data) {
  const p = data?.page || data;
  if (!p || typeof p !== "object") return null;
  return {
    title: p.title || "",
    subtitle: p.subtitle || p.subheading || "",
    html: p.html || p.body || p.content || "",
  };
}

export function normalizeCartItem(item) {
  if (!item || typeof item !== "object") return null;
  const product = item.product || {};
  const slug = item.productSlug || item.product_slug || item.slug || product.slug || product.handle || "";
  const sizeMl = num(item.sizeMl ?? item.size_ml ?? item.size ?? product.volumeMl);
  const bundleQty = num(item.bundleQty ?? item.bundle_qty ?? item.bundle) ?? 1;
  const quantity = num(item.quantity ?? item.qty) ?? 1;
  const unitPriceCents =
    toCents(item.unitPriceCents ?? item.unit_price_cents ?? item.priceCents ?? item.price_cents) ??
    priceToCents(item.price != null ? item : product);
  const lineTotalCents =
    toCents(item.lineTotalCents ?? item.line_total_cents ?? item.lineTotal) ??
    Math.round((unitPriceCents || 0) * quantity);
  const id = item.id ?? item.lineId ?? item.itemId ?? `${slug}-${sizeMl}-${bundleQty}`;
  return {
    id: String(id),
    productSlug: String(slug),
    title: item.title || item.name || item.productTitle || product.title || product.name || "Fragrance",
    image: imageOf(item) || imageOf(product),
    sizeMl,
    bundleQty,
    quantity,
    unitPriceCents: unitPriceCents || 0,
    lineTotalCents: lineTotalCents || 0,
  };
}

export function looksLikeCart(data) {
  if (!data) return false;
  if (Array.isArray(data)) return true;
  const cart = data.cart || data;
  return (
    Array.isArray(cart.items) ||
    Array.isArray(cart.lines) ||
    Array.isArray(cart.cartItems) ||
    cart.subtotalCents != null ||
    cart.subtotal_cents != null
  );
}

export function normalizeCart(data) {
  if (!data) return { items: [], subtotalCents: 0 };
  if (Array.isArray(data)) {
    const items = data.map(normalizeCartItem).filter(Boolean);
    return {
      items,
      subtotalCents: items.reduce((sum, item) => sum + item.lineTotalCents, 0),
    };
  }
  const cart = data.cart || data;
  const items = asList(cart, ["items", "lines", "cartItems"]).map(normalizeCartItem).filter(Boolean);
  const subtotal = toCents(cart.subtotalCents ?? cart.subtotal_cents);
  return {
    items,
    subtotalCents: subtotal != null ? subtotal : items.reduce((sum, item) => sum + item.lineTotalCents, 0),
  };
}

export function normalizeOrder(data) {
  const order = data?.order || data;
  if (!order || typeof order !== "object") return null;
  const items = asList(order, ["items", "lines", "orderItems"]).map(normalizeCartItem).filter(Boolean);
  const subtotalCents = toCents(order.subtotalCents ?? order.subtotal_cents);
  const shippingCents = toCents(order.shippingCents ?? order.shipping_cents);
  const taxCents = toCents(order.taxCents ?? order.tax_cents);
  const totalCents = toCents(order.totalCents ?? order.total_cents ?? order.total);
  return {
    number: String(order.number || order.orderNumber || order.order_number || order.id || ""),
    email: order.email || order.customerEmail || "",
    name: order.name || order.customerName || "",
    status: order.status || "",
    items,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: totalCents != null ? totalCents : items.reduce((sum, item) => sum + item.lineTotalCents, 0),
    shippingMethod: order.shippingMethod || order.shipping_method || "",
    createdAt: order.createdAt || order.created_at || order.placedAt || "",
    addressLine: order.addressLine || order.address || order.line1 || "",
    city: order.city || "",
    region: order.region || order.state || "",
    postalCode: order.postalCode || order.postal_code || order.zip || "",
    country: order.country || "",
  };
}

export function asOrders(data) {
  return asList(data, ["orders", "items", "content"]).map(normalizeOrder).filter((o) => o && o.number);
}
