package com.orviane.service;

import com.orviane.catalog.CatalogJson;
import com.orviane.domain.Accord;
import com.orviane.domain.ContentPage;
import com.orviane.domain.Faq;
import com.orviane.domain.FragranceCollection;
import com.orviane.domain.OrderSequence;
import com.orviane.domain.Product;
import com.orviane.domain.Review;
import com.orviane.repo.ContentPageRepository;
import com.orviane.repo.FaqRepository;
import com.orviane.repo.FragranceCollectionRepository;
import com.orviane.repo.OrderSequenceRepository;
import com.orviane.repo.ProductRepository;
import com.orviane.repo.ReviewRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CatalogSeedService {

  private static final Logger log = LoggerFactory.getLogger(CatalogSeedService.class);

  private final ObjectMapper objectMapper;
  private final ProductRepository products;
  private final FragranceCollectionRepository collections;
  private final ReviewRepository reviews;
  private final FaqRepository faqs;
  private final ContentPageRepository pages;
  private final OrderSequenceRepository sequences;

  public CatalogSeedService(
      ObjectMapper objectMapper,
      ProductRepository products,
      FragranceCollectionRepository collections,
      ReviewRepository reviews,
      FaqRepository faqs,
      ContentPageRepository pages,
      OrderSequenceRepository sequences
  ) {
    this.objectMapper = objectMapper;
    this.products = products;
    this.collections = collections;
    this.reviews = reviews;
    this.faqs = faqs;
    this.pages = pages;
    this.sequences = sequences;
  }

  @Transactional
  public void seed() {
    if (sequences.count() == 0) {
      OrderSequence sequence = new OrderSequence();
      sequence.setId(1);
      sequence.setNextNumber(1001);
      sequences.save(sequence);
    }
    if (products.count() > 0) {
      return;
    }

    CatalogJson.Root root = readCatalog();
    if (root.products() == null || root.products().isEmpty()) {
      throw new IllegalStateException("catalog.json has no products");
    }

    Map<String, FragranceCollection> byHandle = new HashMap<>();
    List<CatalogJson.Collection> sourceCollections = root.collections() == null ? List.of() : root.collections();
    for (int i = 0; i < sourceCollections.size(); i++) {
      CatalogJson.Collection source = sourceCollections.get(i);
      FragranceCollection collection = new FragranceCollection();
      collection.setHandle(source.handle());
      collection.setTitle(source.title());
      collection.setDescription(source.description());
      collection.setImage(source.image());
      collection.setSortIndex(i);
      collections.save(collection);
      byHandle.put(collection.getHandle(), collection);
    }

    for (int i = 0; i < root.products().size(); i++) {
      CatalogJson.Product source = root.products().get(i);
      Product product = new Product();
      product.setSlug(source.slug());
      product.setTitle(source.title());
      product.setShortName(source.shortName());
      product.setPriceCents(source.priceCents());
      product.setCompareCents(source.compareCents());
      product.setImage(source.image());
      product.setRating(source.rating());
      product.setReviewCount(source.reviewCount());
      product.setGender(source.gender());
      product.setVolumeMl(source.volumeMl());
      product.setBestseller(source.bestseller());
      product.setNewArrival(source.newArrival());
      product.setGifting(source.gifting());
      product.setDescription(source.description());
      product.setSortIndex(i);
      if (source.notes() == null) {
        throw new IllegalStateException("Missing notes for " + source.slug());
      }
      product.setNoteTop(source.notes().top());
      product.setNoteHeart(source.notes().heart());
      product.setNoteBase(source.notes().base());
      if (source.tags() != null) {
        product.getTags().addAll(source.tags());
      }
      if (source.collections() != null) {
        for (String handle : source.collections()) {
          FragranceCollection collection = byHandle.get(handle);
          if (collection == null) {
            throw new IllegalStateException("Unknown collection " + handle + " on " + source.slug());
          }
          product.getCollections().add(collection);
        }
      }
      if (source.accords() != null) {
        for (int position = 0; position < source.accords().size(); position++) {
          CatalogJson.Accord sourceAccord = source.accords().get(position);
          Accord accord = new Accord();
          accord.setProduct(product);
          accord.setPosition(position);
          accord.setTitle(sourceAccord.title());
          accord.setText(sourceAccord.text());
          product.getAccords().add(accord);
        }
      }
      products.save(product);
    }

    List<CatalogJson.Review> sourceReviews = root.reviews() == null ? List.of() : root.reviews();
    for (CatalogJson.Review source : sourceReviews) {
      Review review = new Review();
      review.setName(source.name());
      review.setAge(source.age());
      review.setCity(source.city());
      review.setTitle(source.title());
      review.setBody(source.body());
      review.setProductSlug(source.productSlug());
      review.setWeeksAgo(source.weeksAgo());
      review.setImage(source.image());
      reviews.save(review);
    }

    List<CatalogJson.Faq> sourceFaqs = root.faqs() == null ? List.of() : root.faqs();
    for (int i = 0; i < sourceFaqs.size(); i++) {
      CatalogJson.Faq source = sourceFaqs.get(i);
      Faq faq = new Faq();
      faq.setPosition(i);
      faq.setQuestion(source.q());
      faq.setAnswer(source.a());
      faqs.save(faq);
    }

    if (root.pages() != null) {
      for (Map.Entry<String, CatalogJson.Page> entry : root.pages().entrySet()) {
        CatalogJson.Page source = entry.getValue();
        ContentPage page = new ContentPage();
        page.setSlug(entry.getKey());
        page.setTitle(source.title());
        page.setSubtitle(source.subtitle() == null ? "" : source.subtitle());
        page.setHtml(source.html());
        pages.save(page);
      }
    }

    log.info("Seeded ORVIANE catalog with {} products", root.products().size());
  }

  private CatalogJson.Root readCatalog() {
    try (InputStream in = new ClassPathResource("catalog.json").getInputStream()) {
      return objectMapper.readValue(in, CatalogJson.Root.class);
    } catch (IOException ex) {
      throw new IllegalStateException("Failed to read catalog.json", ex);
    }
  }
}
