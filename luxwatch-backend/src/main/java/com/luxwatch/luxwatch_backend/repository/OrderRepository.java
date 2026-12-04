package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUser(User user);

    @Query("SELECT DISTINCT o FROM Order o JOIN o.orderItems oi WHERE oi.product.vendor = :vendor ORDER BY o.orderDate DESC")
    List<Order> findOrdersByVendor(@Param("vendor") User vendor);
}
