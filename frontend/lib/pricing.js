export const SIZE_STEPS = [50, 100, 150, 200, 250];

export const SIZE_MULTIPLIERS = {
  50: 0.72,
  100: 1,
  150: 1.28,
  200: 1.52,
  250: 1.75,
};

export function adjustedCents(baseCents, volumeMl, sizeMl) {
  const base = Number(baseCents) || 0;
  if (Number(volumeMl) !== 100) return base;
  const mult = SIZE_MULTIPLIERS[sizeMl] ?? 1;
  return Math.round(base * mult);
}

export function bundleOffer(sizeAdjusted, sizeAdjustedCompare, bundleQty) {
  const compareBase = sizeAdjustedCompare || 0;
  if (bundleQty === 2) {
    return {
      price: Math.round(sizeAdjusted * 1.3),
      compare: compareBase ? compareBase * 2 : null,
    };
  }
  if (bundleQty === 3) {
    return {
      price: Math.round(sizeAdjusted * 1.65),
      compare: compareBase ? compareBase * 3 : null,
    };
  }
  return {
    price: sizeAdjusted,
    compare: compareBase || null,
  };
}
