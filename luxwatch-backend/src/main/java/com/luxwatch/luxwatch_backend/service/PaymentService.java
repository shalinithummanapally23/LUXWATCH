package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.PaymentRequest;
import com.luxwatch.luxwatch_backend.dto.PaymentResponse;
import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.entity.OrderItem;
import com.luxwatch.luxwatch_backend.entity.Payment;
import com.luxwatch.luxwatch_backend.entity.PaymentMethod;
import com.luxwatch.luxwatch_backend.entity.PaymentStatus;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.OrderRepository;
import com.luxwatch.luxwatch_backend.repository.PaymentRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @Transactional
    public PaymentResponse makePayment(PaymentRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        paymentRepository.findByOrder(order)
                .ifPresent(payment -> {
                    throw new RuntimeException("Payment already completed");
                });

        // Resolve the vendor who owns the watch(es) so 100% of payment goes directly to the vendor
        User vendor = null;
        if (order.getOrderItems() != null) {
            for (OrderItem item : order.getOrderItems()) {
                if (item.getProduct() != null && item.getProduct().getVendor() != null) {
                    vendor = item.getProduct().getVendor();
                    break;
                }
            }
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setVendor(vendor);
        payment.setAmount(order.getTotalAmount());
        payment.setVendorPayoutAmount(order.getTotalAmount()); // 100% payout to vendor only
        payment.setPaymentMethod(
                PaymentMethod.valueOf(
                        request.getPaymentMethod().toUpperCase()
                )
        );
        payment.setPaymentStatus(PaymentStatus.SUCCESS);
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        order.setStatus(Order.OrderStatus.CONFIRMED);

        Payment savedPayment = paymentRepository.save(payment);
        orderRepository.save(order);

        log.info("Direct-to-Vendor Payment Success : {} -> Vendor: {}",
                savedPayment.getTransactionId(),
                vendor != null ? vendor.getEmail() : "N/A");

        return toResponse(savedPayment);
    }

    public PaymentResponse getPayment(Long orderId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        boolean isCustomer = order.getUser().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == User.Role.ADMIN;
        boolean isOrderVendor = order.getOrderItems() != null && order.getOrderItems().stream()
                .anyMatch(oi -> oi.getProduct() != null && oi.getProduct().getVendor() != null
                        && oi.getProduct().getVendor().getId().equals(user.getId()));

        if (!isCustomer && !isAdmin && !isOrderVendor) {
            throw new RuntimeException("You are not authorized");
        }

        Payment payment = paymentRepository.findByOrder(order)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Payment not found"));

        return toResponse(payment);
    }

    public String getPaymentStatus(Long paymentId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Payment not found"));

        boolean isCustomer = payment.getOrder().getUser().getId().equals(user.getId());
        boolean isVendor = payment.getVendor() != null && payment.getVendor().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == User.Role.ADMIN;

        if (!isCustomer && !isVendor && !isAdmin) {
            throw new RuntimeException("You are not authorized");
        }

        return payment.getPaymentStatus().name();
    }

    @Transactional
    public PaymentResponse refundPayment(Long paymentId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Payment not found"));

        boolean isCustomer = payment.getOrder().getUser().getId().equals(user.getId());
        boolean isVendor = payment.getVendor() != null && payment.getVendor().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == User.Role.ADMIN;

        if (!isCustomer && !isVendor && !isAdmin) {
            throw new RuntimeException("You are not authorized");
        }

        payment.setPaymentStatus(PaymentStatus.REFUNDED);

        Payment updatedPayment = paymentRepository.save(payment);

        return toResponse(updatedPayment);
    }

    public List<PaymentResponse> getAllPayments() {

        return paymentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private PaymentResponse toResponse(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getOrder().getId(),
                payment.getAmount(),
                payment.getPaymentMethod().name(),
                payment.getPaymentStatus().name(),
                payment.getTransactionId(),
                payment.getPaymentDate(),
                payment.getVendor() != null ? payment.getVendor().getId() : null,
                payment.getVendor() != null ? payment.getVendor().getFullName() : null,
                payment.getVendorPayoutAmount() != null ? payment.getVendorPayoutAmount() : payment.getAmount()
        );
    }
}
