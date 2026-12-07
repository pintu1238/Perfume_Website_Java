package com.orviane.repo;

import com.orviane.domain.NewsletterSubscriber;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsletterSubscriberRepository extends JpaRepository<NewsletterSubscriber, Long> {

  boolean existsByEmail(String email);
}
