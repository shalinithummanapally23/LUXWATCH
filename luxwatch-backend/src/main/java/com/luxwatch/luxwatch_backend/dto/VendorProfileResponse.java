package com.luxwatch.luxwatch_backend.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VendorProfileResponse {

    private Long id;

    private String vendorName;

    private String businessName;

    private String ownerName;

    private String businessType;

    private String gstNumber;

    private String panNumber;

    private String aadhaarNumber;

    private String businessAddress;

    private String bankAccountNumber;

    private String ifscCode;

    private String vendorPhotoUrl;

    private String panCardUrl;

    private String aadhaarCardUrl;

    private String shopLicenseUrl;

    private String businessLogoUrl;

    private String status;

    private String rejectionReason;
}