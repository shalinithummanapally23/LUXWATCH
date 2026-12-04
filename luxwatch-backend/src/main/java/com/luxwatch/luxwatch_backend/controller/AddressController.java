package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.AddressRequest;
import com.luxwatch.luxwatch_backend.dto.AddressResponse;
import com.luxwatch.luxwatch_backend.service.AddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/address")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @PostMapping
    public ResponseEntity<AddressResponse> addAddress(
            @RequestBody AddressRequest request) {

        return ResponseEntity.ok(
                addressService.addAddress(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<AddressResponse>> getAllAddresses() {

        return ResponseEntity.ok(
                addressService.getAllAddresses()
        );
    }

    @GetMapping("/{addressId}")
    public ResponseEntity<AddressResponse> getAddressById(
            @PathVariable Long addressId) {

        return ResponseEntity.ok(
                addressService.getAddressById(addressId)
        );
    }

    @PutMapping("/{addressId}")
    public ResponseEntity<AddressResponse> updateAddress(
            @PathVariable Long addressId,
            @RequestBody AddressRequest request) {

        return ResponseEntity.ok(
                addressService.updateAddress(addressId, request)
        );
    }

    @DeleteMapping("/{addressId}")
    public ResponseEntity<String> deleteAddress(
            @PathVariable Long addressId) {

        addressService.deleteAddress(addressId);

        return ResponseEntity.ok("Address deleted successfully");
    }

    @PatchMapping("/default/{addressId}")
    public ResponseEntity<AddressResponse> setDefaultAddress(
            @PathVariable Long addressId) {

        return ResponseEntity.ok(
                addressService.setDefaultAddress(addressId)
        );
    }
}