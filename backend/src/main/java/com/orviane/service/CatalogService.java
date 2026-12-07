package com.orviane.service;

import com.orviane.domain.FragranceCollection;
import com.orviane.domain.Product;
import com.orviane.domain.Review;
import com.orviane.dto.AccordResponse;
import com.orviane.dto.CollectionDetailResponse;
import com.orviane.dto.CollectionResponse;
import com.orviane.dto.FaqResponse;
import com.orviane.dto.NotesResponse;
import com.orviane.dto.PageResponse;
import com.orviane.dto.ProductDetailResponse;
import com.orviane.dto.ProductSummaryResponse;
import com.orviane.dto.ReviewResponse;
import com.orviane.error.ApiException;
import com.orviane.repo.ContentPageRepository;
import com.orviane.repo.FaqRepository;
import com.orviane.repo.FragranceCollectionRepository;
import com.orviane.repo.ProductRepository;
import com.orviane.repo.ReviewRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class CatalogService {

  private final ProductRepository products;
  private final FragranceCollectionRepository collections;
  private final ReviewRepository reviews;
  private final FaqRepository faqs;
  private final ContentPageRepository pages;

  public CatalogService(
      ProductRepository products,
      FragranceCollectionRepository collections,
      ReviewRepository reviews,
      FaqRepository faqs,
      ContentPageRepository pages
  ) {
    this.products = products;
    this.collections = collections;
    this.reviews = reviews;
    this.faqs = faqs;
    this.pages = pages;
  }

  public List<ProductSummaryResponse> listProducts(String collection, String q, String sort) {
    List<Product> matches = new ArrayList<>();
    for (Product product : products.findAll()) {
      if (inCollection(product, collection) && matchesQuery(product, q)) {
        matches.add(product);
      }
    }
    matches.sort(comparator(sort));
    return matches.stream().map(this::toSummary).toList();
  }

  public ProductDetailResponse product(String slug) {
    Product product = products.findBySlug(slug)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
    List<ProductSummaryResponse> related = products.findAll().stream()
        .filter(other -> !other.getId().equals(product.getId()))
        .sorted(Comparator.comparingInt(Product::getSortIndex))
        .limit(8)
        .map(this::toSummary)
        .toList();
    List<ReviewResponse> allReviews = reviews.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
        .map(this::toReview)
        .toList();
    return new ProductDetailResponse(
        product.getSlug(),
        product.getTitle(),
        product.getShortName(),
        product.getPriceCents(),
        product.getCompareCents(),
        product.getImage(),
        product.getRating(),
        product.getReviewCount(),
        List.copyOf(product.getTags()),
        product.getGender(),
        product.getVolumeMl(),
        product.isBestseller(),
        product.isNewArrival(),
        product.isGifting(),
        handles(product),
        product.getDescription(),
        new NotesResponse(product.getNoteTop(), product.getNoteHeart(), product.getNoteBase()),
        product.getAccords().stream().map(accord -> new AccordResponse(accord.getTitle(), accord.getText())).toList(),
        allReviews,
        related
    );
  }

  public List<ProductSummaryResponse> search(String q) {
    return listProducts(null, q, null);
  }

  public List<CollectionResponse> collections() {
    return collections.findAll().stream()
        .sorted(Comparator.comparingInt(FragranceCollection::getSortIndex))
        .map(collection -> new CollectionResponse(
            collection.getHandle(),
            collection.getTitle(),
            collection.getDescription(),
            collection.getImage(),
            collection.getProducts().size()
        ))
        .toList();
  }

  public CollectionDetailResponse collection(String handle) {
    FragranceCollection collection = collections.findByHandle(handle)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Collection not found"));
    List<ProductSummaryResponse> productSummaries = collection.getProducts().stream()
        .sorted(Comparator.comparingInt(Product::getSortIndex))
        .map(this::toSummary)
        .toList();
    return new CollectionDetailResponse(
        collection.getHandle(),
        collection.getTitle(),
        collection.getDescription(),
        collection.getImage(),
        productSummaries.size(),
        productSummaries
    );
  }

  public List<FaqResponse> faqs() {
    return faqs.findAll(Sort.by(Sort.Direction.ASC, "position")).stream()
        .map(faq -> new FaqResponse(faq.getQuestion(), faq.getAnswer()))
        .toList();
  }

  public PageResponse page(String slug) {
    return pages.findBySlug(slug)
        .map(page -> new PageResponse(page.getSlug(), page.getTitle(), page.getSubtitle(), page.getHtml()))
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Page not found"));
  }

  private ProductSummaryResponse toSummary(Product product) {
    return new ProductSummaryResponse(
        product.getSlug(),
        product.getTitle(),
        product.getShortName(),
        product.getPriceCents(),
        product.getCompareCents(),
        product.getImage(),
        product.getRating(),
        product.getReviewCount(),
        List.copyOf(product.getTags()),
        product.getGender(),
        product.getVolumeMl(),
        product.isBestseller(),
        product.isNewArrival(),
        product.isGifting(),
        handles(product)
    );
  }

  private ReviewResponse toReview(Review review) {
    return new ReviewResponse(
        review.getName(),
        review.getAge(),
        review.getCity(),
        review.getTitle(),
        review.getBody(),
        review.getProductSlug(),
        review.getWeeksAgo(),
        review.getImage()
    );
  }

  private List<String> handles(Product product) {
    List<String> handles = new ArrayList<>();
    for (FragranceCollection collection : product.getCollections()) {
      handles.add(collection.getHandle());
    }
    return handles;
  }

  private boolean inCollection(Product product, String collection) {
    if (collection == null || collection.isBlank()) {
      return true;
    }
    String handle = collection.trim();
    for (FragranceCollection candidate : product.getCollections()) {
      if (candidate.getHandle().equals(handle)) {
        return true;
      }
    }
    return false;
  }

  private boolean matchesQuery(Product product, String q) {
    if (q == null || q.isBlank()) {
      return true;
    }
    String needle = q.trim().toLowerCase(Locale.ROOT);
    if (contains(product.getTitle(), needle) || contains(product.getShortName(), needle) || contains(product.getDescription(), needle)) {
      return true;
    }
    for (String tag : product.getTags()) {
      if (contains(tag, needle)) {
        return true;
      }
    }
    return false;
  }

  private boolean contains(String value, String needle) {
    return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
  }

  private Comparator<Product> comparator(String sort) {
    String key = sort == null ? "" : sort.trim().toLowerCase(Locale.ROOT);
    return switch (key) {
      case "bestselling" -> Comparator.comparingInt(Product::getReviewCount).reversed()
          .thenComparingInt(Product::getSortIndex);
      case "newest" -> Comparator.comparing(Product::isNewArrival).reversed()
          .thenComparing(Comparator.comparingLong(Product::getId).reversed());
      case "price-asc" -> Comparator.comparingInt(Product::getPriceCents)
          .thenComparingInt(Product::getSortIndex);
      case "price-desc" -> Comparator.comparingInt(Product::getPriceCents).reversed()
          .thenComparingInt(Product::getSortIndex);
      default -> Comparator.comparingInt(Product::getSortIndex);
    };
  }
}
