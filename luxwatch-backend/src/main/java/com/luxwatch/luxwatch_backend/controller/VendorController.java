package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.ApiResponse;
import com.luxwatch.luxwatch_backend.dto.PaymentResponse;
import com.luxwatch.luxwatch_backend.dto.ProductResponse;
import com.luxwatch.luxwatch_backend.dto.VendorDashboardResponse;
import com.luxwatch.luxwatch_backend.dto.VendorOrderResponse;
import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendor")
@RequiredArgsConstructor
public class VendorController {

    private final VendorService vendorService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<VendorDashboardResponse>> myDashboard() {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Dashboard fetched successfully",
                        vendorService.getMyDashboard()
                )
        );
    }

    @GetMapping("/dashboard/{vendorId}")
    public ResponseEntity<ApiResponse<VendorDashboardResponse>> dashboard(
            @PathVariable Long vendorId) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Dashboard fetched successfully",
                        vendorService.getDashboard(vendorId)
                )
        );
    }

    @GetMapping("/products/{vendorId}")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getVendorProducts(
            @PathVariable Long vendorId) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Vendor products fetched successfully",
                        vendorService.getVendorProducts(vendorId)
                )
        );
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<VendorOrderResponse>>> getMyOrders() {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Vendor orders fetched successfully",
                        vendorService.getMyOrders()
                )
        );
    }

    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<ApiResponse<VendorOrderResponse>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam Order.OrderStatus status) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Order status updated to " + status.name(),
                        vendorService.updateOrderStatus(orderId, status)
                )
        );
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getMyPayments() {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Vendor payouts fetched successfully",
                        vendorService.getMyPayments()
                )
        );
    }
}
