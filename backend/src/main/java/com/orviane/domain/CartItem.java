package com.orviane.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "cart_item",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_cart_item_line",
        columnNames = {"cart_id", "product_slug", "size_ml", "bundle_qty"}
    )
)
public class CartItem {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "cart_id", nullable = false)
  private Cart cart;

  @Column(name = "product_slug", nullable = false, length = 120)
  private String productSlug;

  @Column(nullable = false, length = 300)
  private String title;

  @Column(nullable = false, length = 200)
  private String image;

  @Column(name = "size_ml", nullable = false)
  private int sizeMl;

  @Column(name = "bundle_qty", nullable = false)
  private int bundleQty;

  @Column(nullable = false)
  private int quantity;

  @Column(nullable = false)
  private int unitPriceCents;

  @Column(nullable = false)
  private int compareCents;

  public Long getId() {
    return id;
  }

  public Cart getCart() {
    return cart;
  }

  public void setCart(Cart cart) {
    this.cart = cart;
  }

  public String getProductSlug() {
    return productSlug;
  }

  public void setProductSlug(String productSlug) {
    this.productSlug = productSlug;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getImage() {
    return image;
  }

  public void setImage(String image) {
    this.image = image;
  }

  public int getSizeMl() {
    return sizeMl;
  }

  public void setSizeMl(int sizeMl) {
    this.sizeMl = sizeMl;
  }

  public int getBundleQty() {
    return bundleQty;
  }

  public void setBundleQty(int bundleQty) {
    this.bundleQty = bundleQty;
  }

  public int getQuantity() {
    return quantity;
  }

  public void setQuantity(int quantity) {
    this.quantity = quantity;
  }

  public int getUnitPriceCents() {
    return unitPriceCents;
  }

  public void setUnitPriceCents(int unitPriceCents) {
    this.unitPriceCents = unitPriceCents;
  }

  public int getCompareCents() {
    return compareCents;
  }

  public void setCompareCents(int compareCents) {
    this.compareCents = compareCents;
  }
}
