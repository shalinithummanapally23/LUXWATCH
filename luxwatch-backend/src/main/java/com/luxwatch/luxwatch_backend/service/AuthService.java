package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.AuthResponse;
import com.luxwatch.luxwatch_backend.dto.LoginRequest;
import com.luxwatch.luxwatch_backend.dto.RegisterRequest;
import com.luxwatch.luxwatch_backend.dto.VendorApplyRequest;
import com.luxwatch.luxwatch_backend.dto.VendorRegisterRequest;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.VendorApplication;
import com.luxwatch.luxwatch_backend.exception.DuplicateResourceException;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.repository.VendorApplicationRepository;
import com.luxwatch.luxwatch_backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final VendorApplicationRepository vendorApplicationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // ===========================
    // CUSTOMER REGISTER
    // ===========================
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        user.setRole(User.Role.CUSTOMER);
        user.setStatus(User.Status.APPROVED);
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail());

        return buildAuthResponse(user, token);
    }

    // ===========================
    // CUSTOMER LOGIN
    // ===========================
    public AuthResponse customerLogin(LoginRequest request) {

        User user = validateUser(request);

        if (user.getRole() != User.Role.CUSTOMER) {
            throw new RuntimeException("Access denied. Customer login only.");
        }

        if (Boolean.TRUE.equals(user.getIsBlocked())) {
            throw new RuntimeException("Your account has been blocked by the administrator.");
        }

        String token = jwtUtil.generateToken(user.getEmail());

        return buildAuthResponse(user, token);
    }

    // ===========================
    // VENDOR REGISTER (SIMPLE)
    // ===========================
    public String registerVendor(VendorRegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }

        User vendor = new User();

        vendor.setFullName(request.getFullName());
        vendor.setEmail(request.getEmail());
        vendor.setPassword(passwordEncoder.encode(request.getPassword()));
        vendor.setPhoneNumber(request.getPhoneNumber());
        vendor.setAddress(request.getAddress());

        vendor.setRole(User.Role.VENDOR);
        vendor.setStatus(User.Status.PENDING);

        userRepository.save(vendor);

        return "Vendor application submitted. Once the admin verifies your account, you will get portal access.";
    }

    // ===========================
    // VENDOR APPLY (ACCOUNT + KYC)
    // ===========================
    @Transactional
    public String applyVendor(VendorApplyRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }

        User vendor = new User();
        vendor.setFullName(request.getFullName());
        vendor.setEmail(request.getEmail());
        vendor.setPassword(passwordEncoder.encode(request.getPassword()));
        vendor.setPhoneNumber(request.getPhoneNumber());
        vendor.setAddress(request.getAddress());
        vendor.setRole(User.Role.VENDOR);
        vendor.setStatus(User.Status.PENDING);
        vendor = userRepository.save(vendor);

        VendorApplication app = new VendorApplication();
        app.setVendor(vendor);
        app.setBusinessName(request.getBusinessName());
        app.setOwnerName(nonBlankOr(request.getOwnerName(), request.getFullName()));
        app.setBusinessType(nonBlankOr(request.getBusinessType(), "Authorized Watch Boutique"));
        app.setGstNumber(nonBlankOr(request.getGstNumber(), "PENDING-GST"));
        app.setPanNumber(nonBlankOr(request.getPanNumber(), "PENDING-PAN"));
        app.setAadhaarNumber(nonBlankOr(request.getAadhaarNumber(), "PENDING-KYC"));
        app.setPhoneNumber(request.getPhoneNumber());
        app.setEmail(request.getEmail());
        app.setShopAddress(nonBlankOr(request.getShopAddress(), request.getAddress()));
        app.setCity(nonBlankOr(request.getCity(), "Mumbai"));
        app.setState(nonBlankOr(request.getState(), "Maharashtra"));
        app.setPincode(nonBlankOr(request.getPincode(), "400001"));
        app.setBankName(nonBlankOr(request.getBankName(), "HDFC Bank"));
        app.setAccountHolderName(nonBlankOr(request.getAccountHolderName(), request.getFullName()));
        app.setAccountNumber(nonBlankOr(request.getAccountNumber(), "0000000000"));
        app.setIfscCode(nonBlankOr(request.getIfscCode(), "HDFC0000001"));
        vendorApplicationRepository.save(app);

        return "Vendor application submitted successfully! You will get Vendor Portal access once the Admin verifies and approves your application.";
    }

    // ===========================
    // VENDOR LOGIN
    // ===========================
    public AuthResponse vendorLogin(LoginRequest request) {

        User user = validateUser(request);

        if (user.getRole() != User.Role.VENDOR) {
            throw new RuntimeException("Access denied. Vendor login only.");
        }

        if (Boolean.TRUE.equals(user.getIsBlocked())) {
            throw new RuntimeException("Your vendor account has been blocked by the administrator.");
        }

        if (user.getStatus() == User.Status.REJECTED) {
            throw new RuntimeException("Your vendor application was rejected by the admin.");
        }

        if (user.getStatus() != User.Status.APPROVED) {
            throw new RuntimeException("Your vendor application is pending admin verification.");
        }

        String token = jwtUtil.generateToken(user.getEmail());

        return buildAuthResponse(user, token);
    }

    // ===========================
    // ADMIN LOGIN (SINGLE ADMIN ONLY)
    // ===========================
    public AuthResponse adminLogin(LoginRequest request) {

        User user = validateUser(request);

        if (user.getRole() != User.Role.ADMIN) {
            throw new RuntimeException("Access denied. Single Admin login only.");
        }

        String token = jwtUtil.generateToken(user.getEmail());

        return buildAuthResponse(user, token);
    }

    // ===========================
    // COMMON METHODS
    // ===========================

    private String nonBlankOr(String val, String fallback) {
        return (val != null && !val.trim().isEmpty()) ? val.trim() : fallback;
    }

    private User validateUser(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    private AuthResponse buildAuthResponse(User user, String token) {

        return new AuthResponse(
                user.getId(),
                token,
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.getPhoneNumber(),
                user.getAddress()
        );
    }
}
