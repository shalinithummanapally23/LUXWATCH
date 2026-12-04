package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.entity.Payment;
import com.luxwatch.luxwatch_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrder(Order order);

    List<Payment> findByVendorOrderByPaymentDateDesc(User vendor);
}
