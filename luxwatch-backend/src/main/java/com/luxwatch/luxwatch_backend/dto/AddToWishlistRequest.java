package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AddToWishlistRequest {

    @NotNull
    private Long userId;

    @NotNull
    private Long productId;
}