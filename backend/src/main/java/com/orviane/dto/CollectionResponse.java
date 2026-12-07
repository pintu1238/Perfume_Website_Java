package com.orviane.dto;

public record CollectionResponse(
    String handle,
    String title,
    String description,
    String image,
    int productCount
) {
}
