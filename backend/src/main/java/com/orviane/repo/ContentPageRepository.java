package com.orviane.repo;

import com.orviane.domain.ContentPage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ContentPageRepository extends JpaRepository<ContentPage, Long> {

  Optional<ContentPage> findBySlug(String slug);
}
