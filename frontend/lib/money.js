export function money(cents) {
  const n = Number(cents);
  const value = Number.isFinite(n) ? n / 100 : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
