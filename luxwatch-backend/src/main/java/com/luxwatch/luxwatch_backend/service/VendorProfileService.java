package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.VendorProfile;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.VendorProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class VendorProfileService {

    private final VendorProfileRepository vendorProfileRepository;

    public VendorProfile getProfileByVendor(User vendor) {
        return vendorProfileRepository.findByVendor(vendor)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found for user: " + vendor.getEmail()));
    }

    public VendorProfile updateProfile(User vendor, VendorProfile updatedProfile) {
        VendorProfile existing = getProfileByVendor(vendor);
        if (updatedProfile.getBusinessName() != null) existing.setBusinessName(updatedProfile.getBusinessName());
        if (updatedProfile.getOwnerName() != null) existing.setOwnerName(updatedProfile.getOwnerName());
        if (updatedProfile.getBusinessAddress() != null) existing.setBusinessAddress(updatedProfile.getBusinessAddress());
        if (updatedProfile.getBankAccountNumber() != null) existing.setBankAccountNumber(updatedProfile.getBankAccountNumber());
        if (updatedProfile.getIfscCode() != null) existing.setIfscCode(updatedProfile.getIfscCode());
        if (updatedProfile.getBusinessLogoUrl() != null) existing.setBusinessLogoUrl(updatedProfile.getBusinessLogoUrl());
        return vendorProfileRepository.save(existing);
    }
}
