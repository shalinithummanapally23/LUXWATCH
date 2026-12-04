package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.ApiResponse;
import com.luxwatch.luxwatch_backend.dto.AuthResponse;
import com.luxwatch.luxwatch_backend.dto.LoginRequest;
import com.luxwatch.luxwatch_backend.dto.RegisterRequest;
import com.luxwatch.luxwatch_backend.dto.VendorApplyRequest;
import com.luxwatch.luxwatch_backend.dto.VendorRegisterRequest;
import com.luxwatch.luxwatch_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/customer/register")
    public ResponseEntity<ApiResponse<AuthResponse>> customerRegister(
            @Valid @RequestBody RegisterRequest request) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer registered successfully",
                        authService.register(request)
                )
        );
    }

    @PostMapping("/customer/login")
    public ResponseEntity<ApiResponse<AuthResponse>> customerLogin(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer login successful",
                        authService.customerLogin(request)
                )
        );
    }

    @PostMapping("/vendor/register")
    public ResponseEntity<ApiResponse<String>> vendorRegister(
            @Valid @RequestBody VendorRegisterRequest request) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        authService.registerVendor(request),
                        null
                )
        );
    }

    @PostMapping("/vendor/apply")
    public ResponseEntity<ApiResponse<String>> vendorApply(
            @Valid @RequestBody VendorApplyRequest request) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        authService.applyVendor(request),
                        null
                )
        );
    }

    @PostMapping("/vendor/login")
    public ResponseEntity<ApiResponse<AuthResponse>> vendorLogin(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Vendor login successful",
                        authService.vendorLogin(request)
                )
        );
    }

    @PostMapping("/admin/login")
    public ResponseEntity<ApiResponse<AuthResponse>> adminLogin(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Admin login successful",
                        authService.adminLogin(request)
                )
        );
    }
}
