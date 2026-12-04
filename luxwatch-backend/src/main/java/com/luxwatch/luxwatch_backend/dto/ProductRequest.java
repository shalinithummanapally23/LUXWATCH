package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequest {

    @NotBlank(message = "Product name is required")
    private String name;

    @NotNull(message = "Brand ID is required")
    private Long brandId;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private String description;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be greater than zero")
    private BigDecimal price;

    private BigDecimal discountPercent;

    @NotNull(message = "Stock quantity is required")
    private Integer stockQuantity;

    @NotBlank(message = "SKU is required")
    private String sku;

    private String gender;
    private String dialColor;
    private String caseMaterial;
    private String strapMaterial;
    private String movementType;
    private String waterResistance;
    private Integer warrantyMonths;
    private String imageUrl;
    private Boolean isFeatured;
}