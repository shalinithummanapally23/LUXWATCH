package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AddressResponse {

    private Long id;
    private String fullName;
    private String mobileNumber;
    private String addressLine;
    private String city;
    private String state;
    private String country;
    private String pincode;
    private String addressType;
    private Boolean defaultAddress;
}