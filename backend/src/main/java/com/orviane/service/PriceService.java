package com.orviane.service;

import com.orviane.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

@Service
public class PriceService {

  private static final Map<Integer, BigDecimal> SIZE_MULTIPLIERS = Map.of(
      50, new BigDecimal("0.72"),
      100, new BigDecimal("1.00"),
      150, new BigDecimal("1.28"),
      200, new BigDecimal("1.52"),
      250, new BigDecimal("1.75")
  );

  private static final Map<Integer, BigDecimal> BUNDLE_FACTORS = Map.of(
      1, new BigDecimal("1.00"),
      2, new BigDecimal("1.30"),
      3, new BigDecimal("1.65")
  );

  public void validate(int volumeMl, int sizeMl, int bundleQty) {
    if (!BUNDLE_FACTORS.containsKey(bundleQty)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Bundle quantity must be 1, 2, or 3");
    }
    if (volumeMl == 100 && !SIZE_MULTIPLIERS.containsKey(sizeMl)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid size");
    }
  }

  public int resolveSizeMl(int volumeMl, int sizeMl) {
    validate(volumeMl, sizeMl, 1);
    return volumeMl == 100 ? sizeMl : volumeMl;
  }

  public int unitPriceCents(int priceCents, int volumeMl, int sizeMl, int bundleQty) {
    validate(volumeMl, sizeMl, bundleQty);
    int sized = sizeAdjusted(priceCents, volumeMl, sizeMl);
    return round(sized, BUNDLE_FACTORS.get(bundleQty));
  }

  public int compareCents(int compareCents, int volumeMl, int sizeMl, int bundleQty) {
    validate(volumeMl, sizeMl, bundleQty);
    int sized = sizeAdjusted(compareCents, volumeMl, sizeMl);
    return Math.multiplyExact(sized, bundleQty);
  }

  private int sizeAdjusted(int cents, int volumeMl, int sizeMl) {
    if (volumeMl != 100) {
      return cents;
    }
    return round(cents, SIZE_MULTIPLIERS.get(sizeMl));
  }

  private int round(int cents, BigDecimal factor) {
    return BigDecimal.valueOf(cents).multiply(factor).setScale(0, RoundingMode.HALF_UP).intValueExact();
  }
}
