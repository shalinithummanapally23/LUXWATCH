package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class CartSummaryResponse {

    private Long userId;

    private Integer totalProducts;

    private Integer totalQuantity;

    private BigDecimal totalAmount;
}