package com.orviane.repo;

import com.orviane.domain.FragranceCollection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FragranceCollectionRepository extends JpaRepository<FragranceCollection, Long> {

  Optional<FragranceCollection> findByHandle(String handle);
}
