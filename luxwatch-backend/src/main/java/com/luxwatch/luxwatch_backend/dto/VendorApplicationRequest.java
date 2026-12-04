package com.luxwatch.luxwatch_backend.dto;

import lombok.Data;

@Data
public class VendorApplicationRequest {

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
}