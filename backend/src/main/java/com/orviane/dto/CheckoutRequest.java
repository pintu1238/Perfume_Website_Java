package com.orviane.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CheckoutRequest(
    @NotBlank(message = "Name is required") String name,
    @NotBlank(message = "Email is required") @Email(message = "Email is invalid") String email,
    @NotNull(message = "Address is incomplete") @Valid AddressRequest address,
    @NotBlank(message = "Shipping method is required") String shippingMethod
) {
}
