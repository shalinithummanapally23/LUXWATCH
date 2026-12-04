package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.luxwatch.luxwatch_backend.entity.User;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsBySku(String sku);

    List<Product> findByIsActiveTrue();

    List<Product> findByIsActiveFalse();

    List<Product> findByStockQuantityLessThanEqual(Integer stockQuantity);

    Page<Product> findByIsActiveTrue(Pageable pageable);

    List<Product> findByIsFeaturedTrueAndIsActiveTrue();

    List<Product> findByNameContainingIgnoreCaseAndIsActiveTrue(String name);

    List<Product> findByCategoryIdAndIsActiveTrue(Long categoryId);

    List<Product> findByBrandIdAndIsActiveTrue(Long brandId);

    List<Product> findByVendor(User vendor);
}