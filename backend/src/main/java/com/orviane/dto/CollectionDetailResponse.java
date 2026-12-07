package com.orviane.dto;

import java.util.List;

public record CollectionDetailResponse(
    String handle,
    String title,
    String description,
    String image,
    int productCount,
    List<ProductSummaryResponse> products
) {
}
