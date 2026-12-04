package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.ProductRequest;
import com.luxwatch.luxwatch_backend.dto.ProductResponse;
import com.luxwatch.luxwatch_backend.entity.Brand;
import com.luxwatch.luxwatch_backend.entity.Category;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.exception.DuplicateResourceException;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.BrandRepository;
import com.luxwatch.luxwatch_backend.repository.CategoryRepository;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;

    public ProductResponse createProduct(ProductRequest request) {

        if (productRepository.existsBySku(request.getSku())) {
            throw new DuplicateResourceException("Product already exists with SKU: " + request.getSku());
        }

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + request.getBrandId()));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Product product = new Product();
        product.setName(request.getName());
        product.setBrand(brand);
        product.setCategory(category);
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : BigDecimal.ZERO);
        product.setStockQuantity(request.getStockQuantity());
        product.setSku(request.getSku());
        product.setGender(request.getGender() != null ? Product.Gender.valueOf(request.getGender().toUpperCase()) : null);
        product.setDialColor(request.getDialColor());
        product.setCaseMaterial(request.getCaseMaterial());
        product.setStrapMaterial(request.getStrapMaterial());
        product.setMovementType(request.getMovementType() != null ? Product.MovementType.valueOf(request.getMovementType().toUpperCase()) : null);
        product.setWaterResistance(request.getWaterResistance());
        product.setWarrantyMonths(request.getWarrantyMonths() != null ? request.getWarrantyMonths() : 12);
        product.setImageUrl(request.getImageUrl());
        product.setIsFeatured(request.getIsFeatured() != null ? request.getIsFeatured() : false);
        product.setIsActive(true);

        Product saved = productRepository.save(product);

        log.info("Product Created Successfully : {}", saved.getName());
        return mapToResponse(saved);
    }

    public List<ProductResponse> getAllProducts() {
        return productRepository.findByIsActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToResponse(product);
    }

    public List<ProductResponse> getFeaturedProducts() {
        return productRepository.findByIsFeaturedTrueAndIsActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProductResponse> searchProducts(String query) {
        return productRepository.findByNameContainingIgnoreCaseAndIsActiveTrue(query)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProductResponse> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndIsActiveTrue(categoryId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProductResponse> getProductsByBrand(Long brandId) {
        return productRepository.findByBrandIdAndIsActiveTrue(brandId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public Page<ProductResponse> getProductsPaginated(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).ascending());
        return productRepository.findByIsActiveTrue(pageable)
                .map(this::mapToResponse);
    }

    public ProductResponse updateProduct(Long id, ProductRequest request) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + request.getBrandId()));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        product.setName(request.getName());
        product.setBrand(brand);
        product.setCategory(category);
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : BigDecimal.ZERO);
        product.setStockQuantity(request.getStockQuantity());
        product.setDialColor(request.getDialColor());
        product.setCaseMaterial(request.getCaseMaterial());
        product.setStrapMaterial(request.getStrapMaterial());
        product.setMovementType(request.getMovementType() != null ? Product.MovementType.valueOf(request.getMovementType().toUpperCase()) : null);
        product.setWaterResistance(request.getWaterResistance());
        product.setWarrantyMonths(request.getWarrantyMonths() != null ? request.getWarrantyMonths() : 12);
        product.setImageUrl(request.getImageUrl());
        product.setIsFeatured(request.getIsFeatured() != null ? request.getIsFeatured() : false);

        Product updated = productRepository.save(product);
        return mapToResponse(updated);
    }

    public void deactivateProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setIsActive(false);
        productRepository.save(product);
    }

    private ProductResponse mapToResponse(Product product) {

        BigDecimal discountedPrice = product.getPrice();
        if (product.getDiscountPercent() != null && product.getDiscountPercent().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discount = product.getPrice()
                    .multiply(product.getDiscountPercent())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            discountedPrice = product.getPrice().subtract(discount);
        }

        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getBrand().getName(),
                product.getCategory().getName(),
                product.getDescription(),
                product.getPrice(),
                product.getDiscountPercent(),
                discountedPrice,
                product.getStockQuantity(),
                product.getSku(),
                product.getGender() != null ? product.getGender().name() : null,
                product.getDialColor(),
                product.getCaseMaterial(),
                product.getStrapMaterial(),
                product.getMovementType() != null ? product.getMovementType().name() : null,
                product.getWaterResistance(),
                product.getWarrantyMonths(),
                product.getImageUrl(),
                product.getIsFeatured(),
                product.getIsActive(),
                product.getCreatedAt()
        );
    }
}