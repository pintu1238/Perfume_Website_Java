package com.orviane.web;

import com.orviane.dto.CheckoutRequest;
import com.orviane.dto.CheckoutResponse;
import com.orviane.dto.OrderResponse;
import com.orviane.security.CurrentUser;
import com.orviane.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class OrderController {

  private final OrderService orderService;
  private final CurrentUser currentUser;

  public OrderController(OrderService orderService, CurrentUser currentUser) {
    this.orderService = orderService;
    this.currentUser = currentUser;
  }

  @PostMapping("/api/checkout")
  public CheckoutResponse checkout(
      @RequestHeader(value = "X-Cart-Token", required = false) String token,
      @Valid @RequestBody CheckoutRequest request
  ) {
    return orderService.checkout(token, currentUser.optional(), request);
  }

  @GetMapping("/api/orders")
  public List<OrderResponse> mine() {
    return orderService.forUser(currentUser.require().id());
  }

  @GetMapping("/api/orders/{number}")
  public OrderResponse lookup(@PathVariable String number, @RequestParam(required = false) String email) {
    return orderService.lookup(number, email);
  }
}
