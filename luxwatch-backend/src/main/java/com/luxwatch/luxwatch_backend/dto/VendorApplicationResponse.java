package com.luxwatch.luxwatch_backend.dto;

import com.luxwatch.luxwatch_backend.entity.ApplicationStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class VendorApplicationResponse {

    private Long id;

    private String vendorName;

    private String businessName;
    private String ownerName;
    private String businessType;

    private String gstNumber;
    private String panNumber;
    private String aadhaarNumber;

    private String phoneNumber;
    private String email;

    private String shopAddress;
    private String city;
    private String state;
    private String pincode;

    private String bankName;
    private String accountHolderName;
    private String accountNumber;
    private String ifscCode;

    private String aadhaarFrontUrl;
    private String aadhaarBackUrl;
    private String panCardUrl;
    private String gstCertificateUrl;
    private String shopLicenseUrl;
    private String cancelledChequeUrl;
    private String ownerPhotoUrl;
    private String businessLogoUrl;

    private ApplicationStatus status;

    private String rejectionReason;

    private LocalDateTime submittedAt;

    private LocalDateTime reviewedAt;
}