package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.ProductRequest;
import com.luxwatch.luxwatch_backend.dto.ProductResponse;
import com.luxwatch.luxwatch_backend.entity.Brand;
import com.luxwatch.luxwatch_backend.entity.Category;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.BrandRepository;
import com.luxwatch.luxwatch_backend.repository.CategoryRepository;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VendorProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final UserRepository userRepository;

    private User getApprovedVendor() {
        String email = SecurityUtil.getLoggedInUserEmail();
        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        if (vendor.getRole() != User.Role.VENDOR || vendor.getStatus() != User.Status.APPROVED) {
            throw new RuntimeException("Only admin-verified vendors can manage watches");
        }
        return vendor;
    }

    private Product.Gender parseGender(String gender) {
        if (gender == null || gender.isBlank()) return Product.Gender.UNISEX;
        try {
            return Product.Gender.valueOf(gender.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return Product.Gender.UNISEX;
        }
    }

    private Product.MovementType parseMovement(String movement) {
        if (movement == null || movement.isBlank()) return Product.MovementType.AUTOMATIC;
        try {
            return Product.MovementType.valueOf(movement.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return Product.MovementType.AUTOMATIC;
        }
    }

    public ProductResponse addProduct(ProductRequest request) {
        User vendor = getApprovedVendor();

        if (productRepository.existsBySku(request.getSku())) {
            throw new RuntimeException("SKU already exists");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));

        Product product = new Product();
        product.setVendor(vendor);
        product.setCategory(category);
        product.setBrand(brand);

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : BigDecimal.ZERO);
        product.setStockQuantity(request.getStockQuantity());
        product.setSku(request.getSku());

        product.setGender(parseGender(request.getGender()));
        product.setMovementType(parseMovement(request.getMovementType()));

        product.setDialColor(request.getDialColor());
        product.setCaseMaterial(request.getCaseMaterial());
        product.setStrapMaterial(request.getStrapMaterial());
        product.setWaterResistance(request.getWaterResistance());
        product.setWarrantyMonths(request.getWarrantyMonths() != null ? request.getWarrantyMonths() : 24);
        product.setImageUrl(request.getImageUrl());
        product.setIsFeatured(Boolean.TRUE.equals(request.getIsFeatured()));
        product.setIsActive(true);

        product = productRepository.save(product);
        return mapToResponse(product);
    }

    private ProductResponse mapToResponse(Product product) {
        ProductResponse response = new ProductResponse();

        response.setId(product.getId());
        response.setName(product.getName());
        response.setBrandName(product.getBrand().getName());
        response.setCategoryName(product.getCategory().getName());
        response.setDescription(product.getDescription());
        response.setPrice(product.getPrice());
        response.setDiscountPercent(product.getDiscountPercent());

        if (product.getDiscountPercent() != null) {
            BigDecimal discount = product.getPrice()
                    .multiply(product.getDiscountPercent())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            response.setDiscountedPrice(product.getPrice().subtract(discount));
        } else {
            response.setDiscountedPrice(product.getPrice());
        }

        response.setStockQuantity(product.getStockQuantity());
        response.setSku(product.getSku());
        response.setGender(product.getGender() != null ? product.getGender().name() : "UNISEX");
        response.setDialColor(product.getDialColor());
        response.setCaseMaterial(product.getCaseMaterial());
        response.setStrapMaterial(product.getStrapMaterial());
        response.setMovementType(product.getMovementType() != null ? product.getMovementType().name() : "AUTOMATIC");
        response.setWaterResistance(product.getWaterResistance());
        response.setWarrantyMonths(product.getWarrantyMonths());
        response.setImageUrl(product.getImageUrl());
        response.setIsFeatured(product.getIsFeatured());
        response.setIsActive(product.getIsActive());
        response.setCreatedAt(product.getCreatedAt());

        return response;
    }

    public List<ProductResponse> getMyProducts() {
        User vendor = getApprovedVendor();
        return productRepository.findByVendor(vendor)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ProductResponse updateProduct(Long id, ProductRequest request) {
        User vendor = getApprovedVendor();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getVendor() == null || !product.getVendor().getId().equals(vendor.getId())) {
            throw new RuntimeException("You are not authorized to update this product");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));

        product.setName(request.getName());
        product.setCategory(category);
        product.setBrand(brand);
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : BigDecimal.ZERO);
        product.setStockQuantity(request.getStockQuantity());
        product.setSku(request.getSku());
        product.setGender(parseGender(request.getGender()));
        product.setMovementType(parseMovement(request.getMovementType()));
        product.setDialColor(request.getDialColor());
        product.setCaseMaterial(request.getCaseMaterial());
        product.setStrapMaterial(request.getStrapMaterial());
        product.setWaterResistance(request.getWaterResistance());
        product.setWarrantyMonths(request.getWarrantyMonths() != null ? request.getWarrantyMonths() : 24);
        product.setImageUrl(request.getImageUrl());
        product.setIsFeatured(Boolean.TRUE.equals(request.getIsFeatured()));

        product = productRepository.save(product);
        return mapToResponse(product);
    }

    public String deleteProduct(Long id) {
        User vendor = getApprovedVendor();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getVendor() == null || !product.getVendor().getId().equals(vendor.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        product.setIsActive(false);
        productRepository.save(product);
        return "Product deleted successfully";
    }

    public ProductResponse updateStock(Long id, Integer stock) {
        User vendor = getApprovedVendor();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getVendor() == null || !product.getVendor().getId().equals(vendor.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        product.setStockQuantity(stock);
        product = productRepository.save(product);
        return mapToResponse(product);
    }

    public ProductResponse activateProduct(Long id) {
        User vendor = getApprovedVendor();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getVendor() == null || !product.getVendor().getId().equals(vendor.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        product.setIsActive(true);
        product = productRepository.save(product);
        return mapToResponse(product);
    }

    public ProductResponse deactivateProduct(Long id) {
        User vendor = getApprovedVendor();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getVendor() == null || !product.getVendor().getId().equals(vendor.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        product.setIsActive(false);
        product = productRepository.save(product);
        return mapToResponse(product);
    }
}
