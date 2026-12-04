package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.AuthResponse;
import com.luxwatch.luxwatch_backend.dto.ChangePasswordRequest;
import com.luxwatch.luxwatch_backend.dto.UpdateProfileRequest;
import com.luxwatch.luxwatch_backend.dto.UpdateEmailRequest;
import com.luxwatch.luxwatch_backend.dto.UpdatePhoneRequest;
import com.luxwatch.luxwatch_backend.dto.UpdateAddressRequest;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.exception.DuplicateResourceException;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import com.luxwatch.luxwatch_backend.dto.ApiResponse;
import com.luxwatch.luxwatch_backend.dto.PaginationResponse;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthResponse>> getCurrentUser(Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        AuthResponse data = new AuthResponse(
                user.getId(),
                null,
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.getPhoneNumber(),
                user.getAddress()
        );

        return ResponseEntity.ok(ApiResponse.success("User fetched successfully", data));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<String>> updateProfile(
            @RequestBody UpdateProfileRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFullName(request.getFullName());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());

        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", "OK"));
    }

    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<String>> deleteAccount(Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        userRepository.delete(user);

        return ResponseEntity.ok(ApiResponse.success("Account deleted successfully", "OK"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AuthResponse>> getUserById(@PathVariable Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        AuthResponse data = new AuthResponse(
                user.getId(),
                null,
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.getPhoneNumber(),
                user.getAddress()
        );

        return ResponseEntity.ok(ApiResponse.success("User fetched successfully", data));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new RuntimeException("Old password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", "OK"));
    }

    @PutMapping("/update-email")
    public ResponseEntity<ApiResponse<String>> updateEmail(
            @Valid @RequestBody UpdateEmailRequest request,
            Authentication authentication) {

        String currentEmail = authentication.getName();

        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Password is incorrect");
        }

        if (userRepository.existsByEmail(request.getNewEmail())) {
            throw new DuplicateResourceException("Email already in use");
        }

        user.setEmail(request.getNewEmail());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Email updated successfully", "OK"));
    }

    @PutMapping("/update-phone")
    public ResponseEntity<ApiResponse<String>> updatePhone(
            @Valid @RequestBody UpdatePhoneRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setPhoneNumber(request.getPhoneNumber());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Phone number updated successfully", "OK"));
    }

    @PutMapping("/update-address")
    public ResponseEntity<ApiResponse<String>> updateAddress(
            @Valid @RequestBody UpdateAddressRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setAddress(request.getAddress());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", "OK"));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<AuthResponse>>> searchUsers(@RequestParam String query) {

        List<User> users = userRepository
                .findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(query, query);

        List<AuthResponse> data = users.stream()
                .map(user -> new AuthResponse(
                        user.getId(),
                        null,
                        user.getEmail(),
                        user.getFullName(),
                        user.getRole().name(),
                        user.getPhoneNumber(),
                        user.getAddress()))
                .toList();

        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", data));
    }

    @PostMapping("/upload-profile-picture")
    public ResponseEntity<ApiResponse<String>> uploadProfilePicture(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (file.isEmpty()) {
            throw new RuntimeException("Please select a file to upload");
        }

        String uploadDir = "./uploads/profile-images/";
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(uploadDir + fileName);
        Files.write(filePath, file.getBytes());

        user.setProfileImageUrl("/uploads/profile-images/" + fileName);
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Profile picture uploaded successfully", user.getProfileImageUrl()));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuthResponse>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<User> userPage = userRepository.findAll(pageable);

        List<AuthResponse> data = userPage.getContent().stream()
                .map(user -> new AuthResponse(
                        user.getId(),
                        null,
                        user.getEmail(),
                        user.getFullName(),
                        user.getRole().name(),
                        user.getPhoneNumber(),
                        user.getAddress()))
                .toList();

        PaginationResponse pagination = new PaginationResponse(
                userPage.getNumber(),
                userPage.getSize(),
                userPage.getTotalElements(),
                userPage.getTotalPages(),
                userPage.isFirst(),
                userPage.isLast()
        );

        return ResponseEntity.ok(ApiResponse.success("Users fetched successfully", data, pagination));
    }
}