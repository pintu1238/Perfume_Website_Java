package com.orviane.dto;

import java.time.Instant;
import java.util.List;

public record OrderResponse(
    String number,
    String email,
    String status,
    String city,
    List<LineItemResponse> items,
    int subtotalCents,
    int shippingCents,
    int totalCents,
    Instant createdAt
) {
}
