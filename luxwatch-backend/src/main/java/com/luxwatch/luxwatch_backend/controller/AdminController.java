package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.AdminDashboardResponse;
import com.luxwatch.luxwatch_backend.dto.ApiResponse;
import com.luxwatch.luxwatch_backend.dto.OrderResponse;
import com.luxwatch.luxwatch_backend.dto.PaymentResponse;
import com.luxwatch.luxwatch_backend.dto.ReviewResponse;
import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboard() {
        return ResponseEntity.ok(
                ApiResponse.success("Dashboard fetched successfully", adminService.getDashboard())
        );
    }

    @GetMapping("/vendors/pending")
    public ResponseEntity<ApiResponse<List<User>>> getPendingVendors() {
        return ResponseEntity.ok(
                ApiResponse.success("Pending vendors fetched successfully", adminService.getPendingVendors())
        );
    }

    @GetMapping("/vendors/approved")
    public ResponseEntity<ApiResponse<List<User>>> getApprovedVendors() {
        return ResponseEntity.ok(
                ApiResponse.success("Approved vendors fetched successfully", adminService.getApprovedVendors())
        );
    }

    @GetMapping("/vendors/rejected")
    public ResponseEntity<ApiResponse<List<User>>> getRejectedVendors() {
        return ResponseEntity.ok(
                ApiResponse.success("Rejected vendors fetched successfully", adminService.getRejectedVendors())
        );
    }

    @PatchMapping("/vendors/{vendorId}/approve")
    public ResponseEntity<ApiResponse<String>> approveVendor(@PathVariable Long vendorId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.approveVendor(vendorId), null)
        );
    }

    @PatchMapping("/vendors/{vendorId}/reject")
    public ResponseEntity<ApiResponse<String>> rejectVendor(@PathVariable Long vendorId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.rejectVendor(vendorId), null)
        );
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<User>>> getAllCustomers() {
        return ResponseEntity.ok(
                ApiResponse.success("Customers fetched successfully", adminService.getAllCustomers())
        );
    }

    @PatchMapping("/customers/{customerId}/block")
    public ResponseEntity<ApiResponse<String>> blockCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.blockCustomer(customerId), null)
        );
    }

    @PatchMapping("/customers/{customerId}/unblock")
    public ResponseEntity<ApiResponse<String>> unblockCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.unblockCustomer(customerId), null)
        );
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<Product>>> getAllProducts() {
        return ResponseEntity.ok(
                ApiResponse.success("Products fetched successfully", adminService.getAllProducts())
        );
    }

    @PatchMapping("/products/{productId}/deactivate")
    public ResponseEntity<ApiResponse<String>> deactivateProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.deactivateProduct(productId), null)
        );
    }

    @PatchMapping("/products/{productId}/activate")
    public ResponseEntity<ApiResponse<String>> activateProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.activateProduct(productId), null)
        );
    }

    @GetMapping("/products/low-stock")
    public ResponseEntity<ApiResponse<List<Product>>> getLowStockProducts() {
        return ResponseEntity.ok(
                ApiResponse.success("Low stock products fetched successfully", adminService.getLowStockProducts())
        );
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getAllOrders() {
        return ResponseEntity.ok(
                ApiResponse.success("Orders fetched successfully", adminService.getAllOrders())
        );
    }

    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<ApiResponse<String>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam Order.OrderStatus status) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.updateOrderStatus(orderId, status), null)
        );
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getAllPayments() {
        return ResponseEntity.ok(
                ApiResponse.success("Payments fetched successfully", adminService.getAllPayments())
        );
    }

    @PatchMapping("/payments/{paymentId}/refund")
    public ResponseEntity<ApiResponse<String>> refundPayment(@PathVariable Long paymentId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.refundPayment(paymentId), null)
        );
    }

    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getAllReviews() {
        return ResponseEntity.ok(
                ApiResponse.success("Reviews fetched successfully", adminService.getAllReviews())
        );
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<ApiResponse<String>> deleteReview(@PathVariable Long reviewId) {
        return ResponseEntity.ok(
                ApiResponse.success(adminService.deleteReview(reviewId), null)
        );
    }
}
