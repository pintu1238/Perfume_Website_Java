package com.orviane.dto;

import jakarta.validation.constraints.NotBlank;

public record AddressRequest(
    @NotBlank(message = "Address is incomplete") String line1,
    @NotBlank(message = "Address is incomplete") String city,
    @NotBlank(message = "Address is incomplete") String region,
    @NotBlank(message = "Address is incomplete") String postalCode,
    @NotBlank(message = "Address is incomplete") String country
) {
}
