package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateAddressRequest {

    @NotBlank(message = "Address is required")
    private String address;
}