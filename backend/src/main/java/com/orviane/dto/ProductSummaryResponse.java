package com.orviane.dto;

import java.util.List;

public record ProductSummaryResponse(
    String slug,
    String title,
    String shortName,
    int priceCents,
    int compareCents,
    String image,
    double rating,
    int reviewCount,
    List<String> tags,
    String gender,
    int volumeMl,
    boolean bestseller,
    boolean newArrival,
    boolean gifting,
    List<String> collections
) {
}
