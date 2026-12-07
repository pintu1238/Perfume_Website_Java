package com.orviane.service;

import com.orviane.error.ApiException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PriceServiceTest {

  private final PriceService prices = new PriceService();

  @Test
  void noirOudHundredMlBundleTwo() {
    assertEquals(11570, prices.unitPriceCents(8900, 100, 100, 2));
    assertEquals(29800, prices.compareCents(14900, 100, 100, 2));
  }

  @Test
  void sizeMultiplierThenBundleRoundsHalfUp() {
    assertEquals(6408, prices.unitPriceCents(8900, 100, 50, 1));
    assertEquals(8330, prices.unitPriceCents(8900, 100, 50, 2));
    assertEquals(21456, prices.compareCents(14900, 100, 50, 2));
    assertEquals(3, prices.unitPriceCents(2, 100, 100, 2));
  }

  @Test
  void nonHundredMlIgnoresSizeAndStillAppliesBundle() {
    assertEquals(4900, prices.unitPriceCents(4900, 50, 50, 1));
    assertEquals(8085, prices.unitPriceCents(4900, 50, 50, 3));
    assertEquals(23700, prices.compareCents(7900, 50, 50, 3));
    assertEquals(7670, prices.unitPriceCents(5900, 8, 8, 2));
    assertEquals(7670, prices.unitPriceCents(5900, 8, 100, 2));
    assertEquals(19800, prices.compareCents(9900, 8, 8, 2));
    assertEquals(8, prices.resolveSizeMl(8, 100));
  }

  @Test
  void rejectsUnknownSizeAndBundle() {
    assertThrows(ApiException.class, () -> prices.unitPriceCents(8900, 100, 30, 1));
    assertThrows(ApiException.class, () -> prices.unitPriceCents(8900, 100, 100, 4));
  }
}
