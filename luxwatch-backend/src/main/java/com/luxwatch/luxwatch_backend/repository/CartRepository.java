package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.Cart;
import com.luxwatch.luxwatch_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUser(User user);

    boolean existsByUser(User user);

}