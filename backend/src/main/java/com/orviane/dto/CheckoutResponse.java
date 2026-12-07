package com.orviane.dto;

import java.time.Instant;
import java.util.List;

public record CheckoutResponse(
    String number,
    String email,
    String status,
    List<LineItemResponse> items,
    int subtotalCents,
    int shippingCents,
    int totalCents,
    Instant createdAt
) {
}
