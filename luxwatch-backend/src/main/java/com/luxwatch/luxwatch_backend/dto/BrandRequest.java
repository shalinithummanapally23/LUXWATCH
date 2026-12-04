package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BrandRequest {

    @NotBlank(message = "Brand name is required")
    private String name;

    private String countryOfOrigin;

    private String logoUrl;

    private String description;
}