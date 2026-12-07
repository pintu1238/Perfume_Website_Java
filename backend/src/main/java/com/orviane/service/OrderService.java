package com.orviane.service;

import com.orviane.domain.Address;
import com.orviane.domain.Cart;
import com.orviane.domain.CartItem;
import com.orviane.domain.CustomerOrder;
import com.orviane.domain.OrderItem;
import com.orviane.domain.OrderSequence;
import com.orviane.domain.OrderStatus;
import com.orviane.dto.AddressRequest;
import com.orviane.dto.CheckoutRequest;
import com.orviane.dto.CheckoutResponse;
import com.orviane.dto.LineItemResponse;
import com.orviane.dto.OrderResponse;
import com.orviane.error.ApiException;
import com.orviane.repo.CartRepository;
import com.orviane.repo.CustomerOrderRepository;
import com.orviane.repo.OrderSequenceRepository;
import com.orviane.repo.UserRepository;
import com.orviane.security.AuthUser;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class OrderService {

  private final CartRepository carts;
  private final CustomerOrderRepository orders;
  private final OrderSequenceRepository sequences;
  private final UserRepository users;

  public OrderService(
      CartRepository carts,
      CustomerOrderRepository orders,
      OrderSequenceRepository sequences,
      UserRepository users
  ) {
    this.carts = carts;
    this.orders = orders;
    this.sequences = sequences;
    this.users = users;
  }

  @Transactional
  public CheckoutResponse checkout(String token, AuthUser authUser, CheckoutRequest request) {
    if (token == null || token.isBlank()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Cart is empty");
    }
    Cart cart = carts.findByToken(token.trim())
        .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Cart is empty"));
    if (cart.getItems().isEmpty()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Cart is empty");
    }
    if (incomplete(request.address())) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Address is incomplete");
    }

    int subtotal = 0;
    try {
      for (CartItem item : cart.getItems()) {
        subtotal = Math.addExact(subtotal, Math.multiplyExact(item.getUnitPriceCents(), item.getQuantity()));
      }
    } catch (ArithmeticException ex) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Quantity is too large");
    }
    String shippingMethod = request.shippingMethod().trim();
    int shipping = shippingCents(shippingMethod, subtotal);
    int total = Math.addExact(subtotal, shipping);

    OrderSequence sequence = sequences.lock()
        .orElseThrow(() -> new IllegalStateException("Order sequence is not initialized"));
    int next = sequence.getNextNumber();
    sequence.setNextNumber(next + 1);

    CustomerOrder order = new CustomerOrder();
    order.setNumber("ORV-" + next);
    order.setEmail(request.email().trim().toLowerCase(Locale.ROOT));
    order.setCustomerName(request.name().trim());
    order.setAddress(toAddress(request.address()));
    order.setShippingMethod(shippingMethod);
    order.setStatus(OrderStatus.PLACED);
    order.setSubtotalCents(subtotal);
    order.setShippingCents(shipping);
    order.setTotalCents(total);
    order.setCreatedAt(Instant.now());
    if (authUser != null) {
      users.findById(authUser.id()).ifPresent(order::setUser);
      if (cart.getUser() == null) {
        cart.setUser(order.getUser());
      }
    }
    for (CartItem source : cart.getItems()) {
      OrderItem item = new OrderItem();
      item.setCustomerOrder(order);
      item.setProductSlug(source.getProductSlug());
      item.setTitle(source.getTitle());
      item.setImage(source.getImage());
      item.setSizeMl(source.getSizeMl());
      item.setBundleQty(source.getBundleQty());
      item.setQuantity(source.getQuantity());
      item.setUnitPriceCents(source.getUnitPriceCents());
      item.setCompareCents(source.getCompareCents());
      order.getItems().add(item);
    }
    orders.saveAndFlush(order);
    cart.getItems().clear();
    carts.save(cart);
    return toCheckout(order);
  }

  @Transactional(readOnly = true)
  public List<OrderResponse> forUser(Long userId) {
    return orders.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(this::toOrder).toList();
  }

  @Transactional(readOnly = true)
  public OrderResponse lookup(String number, String email) {
    if (email == null || email.isBlank()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Email is required");
    }
    CustomerOrder order = orders.findByNumber(number)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    if (!order.getEmail().equalsIgnoreCase(email.trim())) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Order not found");
    }
    return toOrder(order);
  }

  private int shippingCents(String method, int subtotalCents) {
    if ("express".equals(method)) {
      return 1500;
    }
    if ("standard".equals(method)) {
      return subtotalCents >= 7500 ? 0 : 800;
    }
    throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid shipping method");
  }

  private boolean incomplete(AddressRequest address) {
    return address == null
        || blank(address.line1())
        || blank(address.city())
        || blank(address.region())
        || blank(address.postalCode())
        || blank(address.country());
  }

  private boolean blank(String value) {
    return value == null || value.isBlank();
  }

  private Address toAddress(AddressRequest request) {
    Address address = new Address();
    address.setLine1(request.line1().trim());
    address.setCity(request.city().trim());
    address.setRegion(request.region().trim());
    address.setPostalCode(request.postalCode().trim());
    address.setCountry(request.country().trim());
    return address;
  }

  private CheckoutResponse toCheckout(CustomerOrder order) {
    return new CheckoutResponse(
        order.getNumber(),
        order.getEmail(),
        order.getStatus().name(),
        lines(order),
        order.getSubtotalCents(),
        order.getShippingCents(),
        order.getTotalCents(),
        order.getCreatedAt()
    );
  }

  private OrderResponse toOrder(CustomerOrder order) {
    return new OrderResponse(
        order.getNumber(),
        order.getEmail(),
        order.getStatus().name(),
        order.getAddress().getCity(),
        lines(order),
        order.getSubtotalCents(),
        order.getShippingCents(),
        order.getTotalCents(),
        order.getCreatedAt()
    );
  }

  private List<LineItemResponse> lines(CustomerOrder order) {
    List<LineItemResponse> items = new ArrayList<>();
    for (OrderItem item : order.getItems()) {
      int lineTotal = Math.multiplyExact(item.getUnitPriceCents(), item.getQuantity());
      items.add(new LineItemResponse(
          item.getId(),
          item.getProductSlug(),
          item.getTitle(),
          item.getImage(),
          item.getSizeMl(),
          item.getBundleQty(),
          item.getQuantity(),
          item.getUnitPriceCents(),
          item.getCompareCents(),
          lineTotal
      ));
    }
    return items;
  }
}
