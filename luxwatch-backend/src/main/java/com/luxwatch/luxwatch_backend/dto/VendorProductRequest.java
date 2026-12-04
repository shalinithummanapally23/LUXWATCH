package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VendorProductRequest {

    @NotNull
    private Long vendorId;

    @NotBlank
    private String name;

    @NotBlank
    private String description;

    @NotNull
    private BigDecimal price;

    @NotNull
    private Integer stock;

    @NotNull
    private Boolean active;

    @NotNull
    private Long categoryId;

    @NotNull
    private Long brandId;
}