package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VendorProfileRequest {

    @NotBlank
    private String businessName;

    @NotBlank
    private String ownerName;

    @NotBlank
    private String businessType;

    private String gstNumber;

    @NotBlank
    private String panNumber;

    @NotBlank
    private String aadhaarNumber;

    @NotBlank
    private String businessAddress;

    @NotBlank
    private String bankAccountNumber;

    @NotBlank
    private String ifscCode;

    private String vendorPhotoUrl;

    private String panCardUrl;

    private String aadhaarCardUrl;

    private String shopLicenseUrl;

    private String businessLogoUrl;
}