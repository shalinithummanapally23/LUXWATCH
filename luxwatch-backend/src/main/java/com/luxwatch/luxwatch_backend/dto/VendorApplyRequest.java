package com.luxwatch.luxwatch_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VendorApplyRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @NotBlank(message = "Address is required")
    private String address;

    // Business & KYC details
    @NotBlank(message = "Business name is required")
    private String businessName;

    private String ownerName;
    private String businessType;
    private String gstNumber;
    private String panNumber;
    private String aadhaarNumber;
    private String shopAddress;
    private String city;
    private String state;
    private String pincode;
    private String bankName;
    private String accountHolderName;
    private String accountNumber;
    private String ifscCode;
}
