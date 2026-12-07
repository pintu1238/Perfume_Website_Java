package com.orviane.repo;

import com.orviane.domain.CustomerOrder;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {

  @EntityGraph(attributePaths = "items")
  Optional<CustomerOrder> findByNumber(String number);

  @EntityGraph(attributePaths = "items")
  List<CustomerOrder> findByUser_IdOrderByCreatedAtDesc(Long userId);
}
