package com.orviane.service;

import com.orviane.domain.Cart;
import com.orviane.domain.CartItem;
import com.orviane.domain.Product;
import com.orviane.domain.User;
import com.orviane.dto.AddCartItemRequest;
import com.orviane.dto.CartResponse;
import com.orviane.dto.LineItemResponse;
import com.orviane.error.ApiException;
import com.orviane.repo.CartRepository;
import com.orviane.repo.ProductRepository;
import com.orviane.repo.UserRepository;
import com.orviane.security.AuthUser;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class CartService {

  private final CartRepository carts;
  private final ProductRepository products;
  private final UserRepository users;
  private final PriceService prices;

  public CartService(CartRepository carts, ProductRepository products, UserRepository users, PriceService prices) {
    this.carts = carts;
    this.products = products;
    this.users = users;
    this.prices = prices;
  }

  @Transactional
  public CartResponse get(String token, AuthUser authUser) {
    return toResponse(resolve(token, authUser));
  }

  @Transactional
  public CartResponse add(String token, AuthUser authUser, AddCartItemRequest request) {
    Cart cart = resolve(token, authUser);
    Product product = products.findBySlug(request.productSlug().trim())
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
    int quantity = request.quantity() == null ? 1 : request.quantity();
    if (quantity < 1) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1");
    }
    int sizeMl = prices.resolveSizeMl(product.getVolumeMl(), request.sizeMl());
    int bundleQty = request.bundleQty();
    int unitPrice = prices.unitPriceCents(product.getPriceCents(), product.getVolumeMl(), sizeMl, bundleQty);
    int compare = prices.compareCents(product.getCompareCents(), product.getVolumeMl(), sizeMl, bundleQty);

    CartItem line = null;
    for (CartItem existing : cart.getItems()) {
      if (existing.getProductSlug().equals(product.getSlug())
          && existing.getSizeMl() == sizeMl
          && existing.getBundleQty() == bundleQty) {
        line = existing;
        break;
      }
    }
    try {
      if (line == null) {
        line = new CartItem();
        line.setCart(cart);
        line.setProductSlug(product.getSlug());
        line.setSizeMl(sizeMl);
        line.setBundleQty(bundleQty);
        line.setQuantity(quantity);
        cart.getItems().add(line);
      } else {
        line.setQuantity(Math.addExact(line.getQuantity(), quantity));
      }
      line.setTitle(product.getTitle());
      line.setImage(product.getImage());
      line.setUnitPriceCents(unitPrice);
      line.setCompareCents(compare);
    } catch (ArithmeticException ex) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Quantity is too large");
    }
    carts.saveAndFlush(cart);
    return toResponse(cart);
  }

  @Transactional
  public CartResponse update(String token, AuthUser authUser, Long itemId, int quantity) {
    if (quantity < 0) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Quantity cannot be negative");
    }
    Cart cart = resolve(token, authUser);
    CartItem item = findItem(cart, itemId);
    if (quantity == 0) {
      cart.getItems().remove(item);
      item.setCart(null);
    } else {
      item.setQuantity(quantity);
    }
    carts.saveAndFlush(cart);
    return toResponse(cart);
  }

  @Transactional
  public CartResponse delete(String token, AuthUser authUser, Long itemId) {
    Cart cart = resolve(token, authUser);
    CartItem item = findItem(cart, itemId);
    cart.getItems().remove(item);
    item.setCart(null);
    carts.saveAndFlush(cart);
    return toResponse(cart);
  }

  private Cart resolve(String token, AuthUser authUser) {
    Cart cart = null;
    if (token != null && !token.isBlank()) {
      cart = carts.findByToken(token.trim()).orElse(null);
    }
    if (cart == null) {
      cart = new Cart();
      cart.setToken(UUID.randomUUID().toString());
      cart.setCreatedAt(Instant.now());
    }
    if (authUser != null && cart.getUser() == null) {
      User user = users.findById(authUser.id()).orElse(null);
      if (user != null) {
        cart.setUser(user);
      }
    }
    return carts.save(cart);
  }

  private CartItem findItem(Cart cart, Long itemId) {
    for (CartItem item : cart.getItems()) {
      if (Objects.equals(item.getId(), itemId)) {
        return item;
      }
    }
    throw new ApiException(HttpStatus.NOT_FOUND, "Cart item not found");
  }

  private CartResponse toResponse(Cart cart) {
    List<LineItemResponse> items = new ArrayList<>();
    int subtotal = 0;
    for (CartItem item : cart.getItems()) {
      int lineTotal = lineTotal(item.getUnitPriceCents(), item.getQuantity());
      try {
        subtotal = Math.addExact(subtotal, lineTotal);
      } catch (ArithmeticException ex) {
        throw new ApiException(HttpStatus.BAD_REQUEST, "Quantity is too large");
      }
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
    return new CartResponse(cart.getToken(), items, subtotal);
  }

  private int lineTotal(int unitPriceCents, int quantity) {
    try {
      return Math.multiplyExact(unitPriceCents, quantity);
    } catch (ArithmeticException ex) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Quantity is too large");
    }
  }
}
