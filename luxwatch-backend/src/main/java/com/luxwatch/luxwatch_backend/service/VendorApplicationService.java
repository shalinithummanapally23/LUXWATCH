package com.luxwatch.luxwatch_backend.service;
import com.luxwatch.luxwatch_backend.entity.ApplicationStatus;
import com.luxwatch.luxwatch_backend.dto.VendorApplicationRequest;
import com.luxwatch.luxwatch_backend.dto.VendorApplicationResponse;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.VendorApplication;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.repository.VendorApplicationRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor

public class VendorApplicationService {

    private final VendorApplicationRepository vendorApplicationRepository;

    private final UserRepository userRepository;

    public VendorApplicationResponse submitApplication(
            VendorApplicationRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Vendor not found"));

        if (vendorApplicationRepository.existsByVendor(vendor)) {
            throw new RuntimeException("Application already submitted");
        }

        VendorApplication application = new VendorApplication();

        application.setVendor(vendor);

        application.setBusinessName(request.getBusinessName());
        application.setOwnerName(request.getOwnerName());
        application.setBusinessType(request.getBusinessType());

        application.setGstNumber(request.getGstNumber());
        application.setPanNumber(request.getPanNumber());
        application.setAadhaarNumber(request.getAadhaarNumber());

        application.setPhoneNumber(request.getPhoneNumber());
        application.setEmail(request.getEmail());

        application.setShopAddress(request.getShopAddress());
        application.setCity(request.getCity());
        application.setState(request.getState());
        application.setPincode(request.getPincode());

        application.setBankName(request.getBankName());
        application.setAccountHolderName(request.getAccountHolderName());
        application.setAccountNumber(request.getAccountNumber());
        application.setIfscCode(request.getIfscCode());

        application.setAadhaarFrontUrl(request.getAadhaarFrontUrl());
        application.setAadhaarBackUrl(request.getAadhaarBackUrl());
        application.setPanCardUrl(request.getPanCardUrl());
        application.setGstCertificateUrl(request.getGstCertificateUrl());
        application.setShopLicenseUrl(request.getShopLicenseUrl());
        application.setCancelledChequeUrl(request.getCancelledChequeUrl());
        application.setOwnerPhotoUrl(request.getOwnerPhotoUrl());
        application.setBusinessLogoUrl(request.getBusinessLogoUrl());

        application = vendorApplicationRepository.save(application);

        return mapToResponse(application);
    }

    private VendorApplicationResponse mapToResponse(
            VendorApplication application) {

        VendorApplicationResponse response =
                new VendorApplicationResponse();

        response.setId(application.getId());

        response.setVendorName(
                application.getVendor().getFullName());

        response.setBusinessName(application.getBusinessName());
        response.setOwnerName(application.getOwnerName());
        response.setBusinessType(application.getBusinessType());

        response.setGstNumber(application.getGstNumber());
        response.setPanNumber(application.getPanNumber());
        response.setAadhaarNumber(application.getAadhaarNumber());

        response.setPhoneNumber(application.getPhoneNumber());
        response.setEmail(application.getEmail());

        response.setShopAddress(application.getShopAddress());
        response.setCity(application.getCity());
        response.setState(application.getState());
        response.setPincode(application.getPincode());

        response.setBankName(application.getBankName());
        response.setAccountHolderName(application.getAccountHolderName());
        response.setAccountNumber(application.getAccountNumber());
        response.setIfscCode(application.getIfscCode());

        response.setAadhaarFrontUrl(application.getAadhaarFrontUrl());
        response.setAadhaarBackUrl(application.getAadhaarBackUrl());
        response.setPanCardUrl(application.getPanCardUrl());
        response.setGstCertificateUrl(application.getGstCertificateUrl());
        response.setShopLicenseUrl(application.getShopLicenseUrl());
        response.setCancelledChequeUrl(application.getCancelledChequeUrl());
        response.setOwnerPhotoUrl(application.getOwnerPhotoUrl());
        response.setBusinessLogoUrl(application.getBusinessLogoUrl());

        response.setStatus(application.getStatus());
        response.setRejectionReason(application.getRejectionReason());
        response.setSubmittedAt(application.getSubmittedAt());
        response.setReviewedAt(application.getReviewedAt());

        return response;
    }
    public VendorApplicationResponse getMyApplication() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Vendor not found"));

        VendorApplication application = vendorApplicationRepository
                .findByVendor(vendor)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Application not found"));

        return mapToResponse(application);
    }

    public VendorApplicationResponse updateApplication(
            VendorApplicationRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Vendor not found"));

        VendorApplication application = vendorApplicationRepository
                .findByVendor(vendor)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Application not found"));

        application.setBusinessName(request.getBusinessName());
        application.setOwnerName(request.getOwnerName());
        application.setBusinessType(request.getBusinessType());

        application.setGstNumber(request.getGstNumber());
        application.setPanNumber(request.getPanNumber());
        application.setAadhaarNumber(request.getAadhaarNumber());

        application.setPhoneNumber(request.getPhoneNumber());
        application.setEmail(request.getEmail());

        application.setShopAddress(request.getShopAddress());
        application.setCity(request.getCity());
        application.setState(request.getState());
        application.setPincode(request.getPincode());

        application.setBankName(request.getBankName());
        application.setAccountHolderName(request.getAccountHolderName());
        application.setAccountNumber(request.getAccountNumber());
        application.setIfscCode(request.getIfscCode());

        application.setAadhaarFrontUrl(request.getAadhaarFrontUrl());
        application.setAadhaarBackUrl(request.getAadhaarBackUrl());
        application.setPanCardUrl(request.getPanCardUrl());
        application.setGstCertificateUrl(request.getGstCertificateUrl());
        application.setShopLicenseUrl(request.getShopLicenseUrl());
        application.setCancelledChequeUrl(request.getCancelledChequeUrl());
        application.setOwnerPhotoUrl(request.getOwnerPhotoUrl());
        application.setBusinessLogoUrl(request.getBusinessLogoUrl());

        application = vendorApplicationRepository.save(application);

        return mapToResponse(application);
    }

    public List<VendorApplicationResponse> getPendingApplications() {

        return vendorApplicationRepository.findByStatus(ApplicationStatus.PENDING)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public VendorApplicationResponse getApplicationById(Long id) {

        VendorApplication application = vendorApplicationRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Application not found"));

        return mapToResponse(application);
    }

    public VendorApplicationResponse approveApplication(Long id) {

        VendorApplication application = vendorApplicationRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Application not found"));

        application.setStatus(ApplicationStatus.APPROVED);
        application.setReviewedAt(java.time.LocalDateTime.now());

        User vendor = application.getVendor();
        vendor.setStatus(User.Status.APPROVED);

        userRepository.save(vendor);

        application = vendorApplicationRepository.save(application);

        return mapToResponse(application);
    }

    public VendorApplicationResponse rejectApplication(Long id, String reason) {

        VendorApplication application = vendorApplicationRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Application not found"));

        application.setStatus(ApplicationStatus.REJECTED);
        application.setRejectionReason(reason);
        application.setReviewedAt(java.time.LocalDateTime.now());

        User vendor = application.getVendor();
        vendor.setStatus(User.Status.REJECTED);

        userRepository.save(vendor);

        application = vendorApplicationRepository.save(application);

        return mapToResponse(application);
    }
}