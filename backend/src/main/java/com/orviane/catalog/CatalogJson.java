package com.orviane.catalog;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
import java.util.Map;

public final class CatalogJson {

  private CatalogJson() {
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Root(
      List<Product> products,
      List<Collection> collections,
      List<Review> reviews,
      List<Faq> faqs,
      Map<String, Page> pages
  ) {
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Product(
      String slug,
      String title,
      String shortName,
      int priceCents,
      int compareCents,
      String image,
      double rating,
      int reviewCount,
      List<String> tags,
      List<String> collections,
      String gender,
      int volumeMl,
      boolean bestseller,
      boolean newArrival,
      boolean gifting,
      String description,
      Notes notes,
      List<Accord> accords
  ) {
  }

  public record Notes(String top, String heart, String base) {
  }

  public record Accord(String title, String text) {
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Collection(String handle, String title, String description, String image) {
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Review(
      String name,
      int age,
      String city,
      String title,
      String body,
      String productSlug,
      int weeksAgo,
      String image
  ) {
  }

  public record Faq(String q, String a) {
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Page(String title, String subtitle, String html) {
  }
}
