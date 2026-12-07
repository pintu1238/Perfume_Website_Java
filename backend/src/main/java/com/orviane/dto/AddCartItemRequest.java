package com.orviane.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AddCartItemRequest(
    @NotBlank(message = "Product is required") String productSlug,
    @NotNull(message = "Size is required") Integer sizeMl,
    @NotNull(message = "Bundle quantity must be 1, 2, or 3")
    @Min(value = 1, message = "Bundle quantity must be 1, 2, or 3")
    @Max(value = 3, message = "Bundle quantity must be 1, 2, or 3")
    Integer bundleQty,
    @Min(value = 1, message = "Quantity must be at least 1") Integer quantity
) {
}
