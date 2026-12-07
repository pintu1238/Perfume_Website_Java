package com.orviane.dto;

public record LineItemResponse(
    Long id,
    String productSlug,
    String title,
    String image,
    int sizeMl,
    int bundleQty,
    int quantity,
    int unitPriceCents,
    int compareCents,
    int lineTotalCents
) {
}
