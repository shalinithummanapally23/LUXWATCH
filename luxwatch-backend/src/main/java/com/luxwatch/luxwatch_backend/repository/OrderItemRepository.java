package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

}