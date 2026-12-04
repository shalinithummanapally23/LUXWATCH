package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.VendorApplicationRequest;
import com.luxwatch.luxwatch_backend.dto.VendorApplicationResponse;
import com.luxwatch.luxwatch_backend.service.VendorApplicationService;
import lombok.RequiredArgsConstructor;
import com.luxwatch.luxwatch_backend.dto.RejectApplicationRequest;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/vendor-application")
@RequiredArgsConstructor
public class VendorApplicationController {

    private final VendorApplicationService vendorApplicationService;

    @PostMapping("/submit")
    public VendorApplicationResponse submitApplication(
            @RequestBody VendorApplicationRequest request) {

        return vendorApplicationService.submitApplication(request);
    }

    @GetMapping("/my-application")
    public VendorApplicationResponse getMyApplication() {

        return vendorApplicationService.getMyApplication();
    }

    @PutMapping("/update")
    public VendorApplicationResponse updateApplication(
            @RequestBody VendorApplicationRequest request) {

        return vendorApplicationService.updateApplication(request);
    }

    @GetMapping("/pending")
    public List<VendorApplicationResponse> getPendingApplications() {

        return vendorApplicationService.getPendingApplications();
    }

    @GetMapping("/{id}")
    public VendorApplicationResponse getApplicationById(
            @PathVariable Long id) {

        return vendorApplicationService.getApplicationById(id);
    }

    @PutMapping("/approve/{id}")
    public VendorApplicationResponse approveApplication(
            @PathVariable Long id) {

        return vendorApplicationService.approveApplication(id);
    }

    @PutMapping("/reject/{id}")
    public VendorApplicationResponse rejectApplication(
            @PathVariable Long id,
            @RequestBody RejectApplicationRequest request) {

        return vendorApplicationService.rejectApplication(
                id,
                request.getReason());
    }
}