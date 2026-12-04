package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateCartRequest {

    @NotNull
    private Integer quantity;
}