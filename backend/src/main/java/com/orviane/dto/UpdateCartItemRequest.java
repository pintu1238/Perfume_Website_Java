package com.orviane.dto;

import jakarta.validation.constraints.NotNull;

public record UpdateCartItemRequest(
    @NotNull(message = "Quantity is required") Integer quantity
) {
}
