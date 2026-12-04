package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByUser(User user);

    Optional<Wishlist> findByUserAndProduct(User user, Product product);

    long countByUser(User user);

}