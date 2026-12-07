package com.orviane.web;

import com.orviane.dto.CollectionDetailResponse;
import com.orviane.dto.CollectionResponse;
import com.orviane.dto.FaqResponse;
import com.orviane.dto.PageResponse;
import com.orviane.dto.ProductDetailResponse;
import com.orviane.dto.ProductSummaryResponse;
import com.orviane.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

  private final CatalogService catalogService;

  public CatalogController(CatalogService catalogService) {
    this.catalogService = catalogService;
  }

  @GetMapping("/products")
  public List<ProductSummaryResponse> products(
      @RequestParam(required = false) String collection,
      @RequestParam(required = false) String q,
      @RequestParam(required = false) String sort
  ) {
    return catalogService.listProducts(collection, q, sort);
  }

  @GetMapping("/products/{slug}")
  public ProductDetailResponse product(@PathVariable String slug) {
    return catalogService.product(slug);
  }

  @GetMapping("/collections")
  public List<CollectionResponse> collections() {
    return catalogService.collections();
  }

  @GetMapping("/collections/{handle}")
  public CollectionDetailResponse collection(@PathVariable String handle) {
    return catalogService.collection(handle);
  }

  @GetMapping("/search")
  public List<ProductSummaryResponse> search(@RequestParam(required = false) String q) {
    return catalogService.search(q);
  }

  @GetMapping("/faqs")
  public List<FaqResponse> faqs() {
    return catalogService.faqs();
  }

  @GetMapping("/pages/{slug}")
  public PageResponse page(@PathVariable String slug) {
    return catalogService.page(slug);
  }
}
