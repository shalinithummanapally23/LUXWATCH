package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductResponse {

    private Long id;
    private String name;
    private String brandName;
    private String categoryName;
    private String description;
    private BigDecimal price;
    private BigDecimal discountPercent;
    private BigDecimal discountedPrice;
    private Integer stockQuantity;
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
    private Boolean isActive;
    private LocalDateTime createdAt;
}