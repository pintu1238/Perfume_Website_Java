package com.orviane.service;

import com.orviane.domain.NewsletterSubscriber;
import com.orviane.repo.NewsletterSubscriberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;

@Service
public class NewsletterService {

  private final NewsletterSubscriberRepository subscribers;

  public NewsletterService(NewsletterSubscriberRepository subscribers) {
    this.subscribers = subscribers;
  }

  @Transactional
  public void subscribe(String email) {
    String normalized = email.trim().toLowerCase(Locale.ROOT);
    if (subscribers.existsByEmail(normalized)) {
      return;
    }
    NewsletterSubscriber subscriber = new NewsletterSubscriber();
    subscriber.setEmail(normalized);
    subscriber.setCreatedAt(Instant.now());
    subscribers.save(subscriber);
  }
}
