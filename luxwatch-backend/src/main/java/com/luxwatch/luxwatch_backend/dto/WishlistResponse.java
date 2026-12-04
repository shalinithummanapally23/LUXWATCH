package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class WishlistResponse {

    private Long wishlistId;
    private Long productId;
    private String productName;
    private String brandName;
    private String categoryName;
    private LocalDateTime addedAt;
}