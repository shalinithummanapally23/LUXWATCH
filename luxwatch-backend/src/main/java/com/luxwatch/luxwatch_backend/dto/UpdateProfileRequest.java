package com.luxwatch.luxwatch_backend.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {

    private String fullName;

    private String phoneNumber;

    private String address;
}
