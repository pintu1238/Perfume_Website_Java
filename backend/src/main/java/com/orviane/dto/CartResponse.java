package com.orviane.dto;

import java.util.List;

public record CartResponse(String token, List<LineItemResponse> items, int subtotalCents) {
}
