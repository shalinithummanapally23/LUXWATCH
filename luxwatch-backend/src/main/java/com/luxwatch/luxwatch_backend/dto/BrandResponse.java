package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BrandResponse {

    private Long id;
    private String name;
    private String countryOfOrigin;
    private String logoUrl;
    private String description;
    private Boolean isActive;
}