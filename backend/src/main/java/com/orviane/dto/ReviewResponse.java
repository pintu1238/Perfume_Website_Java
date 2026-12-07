package com.orviane.dto;

public record ReviewResponse(
    String name,
    int age,
    String city,
    String title,
    String body,
    String productSlug,
    int weeksAgo,
    String image
) {
}
