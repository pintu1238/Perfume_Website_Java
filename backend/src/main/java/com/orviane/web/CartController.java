package com.orviane.web;

import com.orviane.dto.AddCartItemRequest;
import com.orviane.dto.CartResponse;
import com.orviane.dto.UpdateCartItemRequest;
import com.orviane.security.CurrentUser;
import com.orviane.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cart")
public class CartController {

  private final CartService cartService;
  private final CurrentUser currentUser;

  public CartController(CartService cartService, CurrentUser currentUser) {
    this.cartService = cartService;
    this.currentUser = currentUser;
  }

  @GetMapping
  public CartResponse get(@RequestHeader(value = "X-Cart-Token", required = false) String token) {
    return cartService.get(token, currentUser.optional());
  }

  @PostMapping("/items")
  public CartResponse add(
      @RequestHeader(value = "X-Cart-Token", required = false) String token,
      @Valid @RequestBody AddCartItemRequest request
  ) {
    return cartService.add(token, currentUser.optional(), request);
  }

  @PatchMapping("/items/{id}")
  public CartResponse update(
      @RequestHeader(value = "X-Cart-Token", required = false) String token,
      @PathVariable Long id,
      @Valid @RequestBody UpdateCartItemRequest request
  ) {
    return cartService.update(token, currentUser.optional(), id, request.quantity());
  }

  @DeleteMapping("/items/{id}")
  public CartResponse delete(
      @RequestHeader(value = "X-Cart-Token", required = false) String token,
      @PathVariable Long id
  ) {
    return cartService.delete(token, currentUser.optional(), id);
  }
}
