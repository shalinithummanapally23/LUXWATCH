package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.AdminDashboardResponse;
import com.luxwatch.luxwatch_backend.dto.OrderItemResponse;
import com.luxwatch.luxwatch_backend.dto.OrderResponse;
import com.luxwatch.luxwatch_backend.dto.PaymentResponse;
import com.luxwatch.luxwatch_backend.dto.ReviewResponse;
import com.luxwatch.luxwatch_backend.entity.ApplicationStatus;
import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.entity.Payment;
import com.luxwatch.luxwatch_backend.entity.PaymentStatus;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.Review;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.OrderRepository;
import com.luxwatch.luxwatch_backend.repository.PaymentRepository;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import com.luxwatch.luxwatch_backend.repository.ReviewRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.repository.VendorApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final VendorApplicationRepository vendorApplicationRepository;

    public AdminDashboardResponse getDashboard() {

        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        long totalVendors = userRepository.countByRole(User.Role.VENDOR);

        long pendingVendors = userRepository
                .findByRoleAndStatus(User.Role.VENDOR, User.Status.PENDING)
                .size();

        long approvedVendors = userRepository
                .findByRoleAndStatus(User.Role.VENDOR, User.Status.APPROVED)
                .size();

        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        long totalPayments = paymentRepository.count();
        long totalReviews = reviewRepository.count();

        return new AdminDashboardResponse(
                totalCustomers,
                totalVendors,
                pendingVendors,
                approvedVendors,
                totalProducts,
                totalOrders,
                totalPayments,
                totalReviews
        );
    }

    public String approveVendor(Long vendorId) {

        User vendor = userRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        vendor.setStatus(User.Status.APPROVED);
        userRepository.save(vendor);

        vendorApplicationRepository.findByVendor(vendor).ifPresent(app -> {
            app.setStatus(ApplicationStatus.APPROVED);
            app.setReviewedAt(LocalDateTime.now());
            vendorApplicationRepository.save(app);
        });

        return "Vendor verified and approved successfully";
    }

    public String rejectVendor(Long vendorId) {

        User vendor = userRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        vendor.setStatus(User.Status.REJECTED);
        userRepository.save(vendor);

        vendorApplicationRepository.findByVendor(vendor).ifPresent(app -> {
            app.setStatus(ApplicationStatus.REJECTED);
            app.setReviewedAt(LocalDateTime.now());
            vendorApplicationRepository.save(app);
        });

        return "Vendor rejected successfully";
    }

    public List<User> getPendingVendors() {
        return userRepository.findByRoleAndStatus(User.Role.VENDOR, User.Status.PENDING);
    }

    public List<User> getApprovedVendors() {
        return userRepository.findByRoleAndStatus(User.Role.VENDOR, User.Status.APPROVED);
    }

    public List<User> getRejectedVendors() {
        return userRepository.findByRoleAndStatus(User.Role.VENDOR, User.Status.REJECTED);
    }

    public List<User> getAllCustomers() {
        return userRepository.findByRole(User.Role.CUSTOMER);
    }

    public String blockCustomer(Long customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        customer.setIsBlocked(true);
        userRepository.save(customer);
        return "Customer blocked successfully";
    }

    public String unblockCustomer(Long customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
        customer.setIsBlocked(false);
        userRepository.save(customer);
        return "Customer unblocked successfully";
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public String deactivateProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        product.setIsActive(false);
        productRepository.save(product);
        return "Product deactivated successfully";
    }

    public String activateProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        product.setIsActive(true);
        productRepository.save(product);
        return "Product activated successfully";
    }

    public List<Product> getLowStockProducts() {
        return productRepository.findByStockQuantityLessThanEqual(5);
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream().map(order -> {
            List<OrderItemResponse> items = order.getOrderItems() == null
                    ? List.of()
                    : order.getOrderItems().stream()
                    .map(oi -> new OrderItemResponse(
                            oi.getProduct().getId(),
                            oi.getProduct().getName(),
                            oi.getQuantity(),
                            oi.getPrice(),
                            oi.getSubtotal()
                    ))
                    .toList();

            return new OrderResponse(
                    order.getId(),
                    order.getUser().getId(),
                    order.getUser().getFullName(),
                    order.getTotalAmount(),
                    order.getStatus(),
                    order.getOrderDate(),
                    items
            );
        }).toList();
    }

    public String updateOrderStatus(Long orderId, Order.OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        order.setStatus(status);
        orderRepository.save(order);
        return "Order status updated successfully";
    }

    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(p -> new PaymentResponse(
                        p.getId(),
                        p.getOrder().getId(),
                        p.getAmount(),
                        p.getPaymentMethod().name(),
                        p.getPaymentStatus().name(),
                        p.getTransactionId(),
                        p.getPaymentDate(),
                        p.getVendor() != null ? p.getVendor().getId() : null,
                        p.getVendor() != null ? p.getVendor().getFullName() : null,
                        p.getVendorPayoutAmount() != null ? p.getVendorPayoutAmount() : p.getAmount()
                ))
                .toList();
    }

    public String refundPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        payment.setPaymentStatus(PaymentStatus.REFUNDED);
        paymentRepository.save(payment);
        return "Payment refunded successfully";
    }

    public List<ReviewResponse> getAllReviews() {
        return reviewRepository.findAll().stream()
                .map(r -> new ReviewResponse(
                        r.getId(),
                        r.getUser().getFullName(),
                        r.getProduct().getName(),
                        r.getRating(),
                        r.getComment(),
                        r.getCreatedAt()
                ))
                .toList();
    }

    public String deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        reviewRepository.delete(review);
        return "Review deleted successfully";
    }
}
