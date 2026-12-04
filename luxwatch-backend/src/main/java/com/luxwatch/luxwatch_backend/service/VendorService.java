package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.OrderItemResponse;
import com.luxwatch.luxwatch_backend.dto.PaymentResponse;
import com.luxwatch.luxwatch_backend.dto.ProductResponse;
import com.luxwatch.luxwatch_backend.dto.VendorDashboardResponse;
import com.luxwatch.luxwatch_backend.dto.VendorOrderResponse;
import com.luxwatch.luxwatch_backend.entity.Address;
import com.luxwatch.luxwatch_backend.entity.Order;
import com.luxwatch.luxwatch_backend.entity.OrderItem;
import com.luxwatch.luxwatch_backend.entity.Payment;
import com.luxwatch.luxwatch_backend.entity.PaymentStatus;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.OrderRepository;
import com.luxwatch.luxwatch_backend.repository.PaymentRepository;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VendorService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    private User getLoggedInApprovedVendor() {
        String email = SecurityUtil.getLoggedInUserEmail();
        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        if (vendor.getRole() != User.Role.VENDOR || vendor.getStatus() != User.Status.APPROVED) {
            throw new RuntimeException("Vendor account must be verified by admin");
        }
        return vendor;
    }

    public VendorDashboardResponse getDashboard(Long vendorId) {
        User vendor = userRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        return buildDashboard(vendor);
    }

    public VendorDashboardResponse getMyDashboard() {
        return buildDashboard(getLoggedInApprovedVendor());
    }

    private VendorDashboardResponse buildDashboard(User vendor) {
        long totalProducts = productRepository.findByVendor(vendor).size();
        List<Order> vendorOrders = orderRepository.findOrdersByVendor(vendor);

        long pendingOrders = vendorOrders.stream()
                .filter(o -> o.getStatus() == Order.OrderStatus.PENDING
                        || o.getStatus() == Order.OrderStatus.CONFIRMED
                        || o.getStatus() == Order.OrderStatus.SHIPPED)
                .count();

        long deliveredOrders = vendorOrders.stream()
                .filter(o -> o.getStatus() == Order.OrderStatus.DELIVERED)
                .count();

        BigDecimal totalEarnings = paymentRepository.findByVendorOrderByPaymentDateDesc(vendor)
                .stream()
                .filter(p -> p.getPaymentStatus() == PaymentStatus.SUCCESS)
                .map(p -> p.getVendorPayoutAmount() != null ? p.getVendorPayoutAmount() : p.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new VendorDashboardResponse(
                vendor.getFullName(),
                totalProducts,
                pendingOrders,
                deliveredOrders,
                totalEarnings
        );
    }

    public List<ProductResponse> getVendorProducts(Long vendorId) {
        User vendor = userRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        return productRepository.findByVendor(vendor)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<VendorOrderResponse> getMyOrders() {
        User vendor = getLoggedInApprovedVendor();
        List<Order> orders = orderRepository.findOrdersByVendor(vendor);

        return orders.stream()
                .map(order -> toVendorOrderResponse(order, vendor))
                .toList();
    }

    @Transactional
    public VendorOrderResponse updateOrderStatus(Long orderId, Order.OrderStatus nextStatus) {
        User vendor = getLoggedInApprovedVendor();

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        boolean ownsItemInOrder = order.getOrderItems() != null && order.getOrderItems().stream()
                .anyMatch(item -> item.getProduct() != null
                        && item.getProduct().getVendor() != null
                        && item.getProduct().getVendor().getId().equals(vendor.getId()));

        if (!ownsItemInOrder) {
            throw new RuntimeException("You are not authorized to fulfill this order");
        }

        if (order.getStatus() == Order.OrderStatus.CANCELLED) {
            throw new RuntimeException("Cancelled orders cannot be updated");
        }

        order.setStatus(nextStatus);
        Order saved = orderRepository.save(order);
        return toVendorOrderResponse(saved, vendor);
    }

    public List<PaymentResponse> getMyPayments() {
        User vendor = getLoggedInApprovedVendor();
        return paymentRepository.findByVendorOrderByPaymentDateDesc(vendor)
                .stream()
                .map(p -> new PaymentResponse(
                        p.getId(),
                        p.getOrder().getId(),
                        p.getAmount(),
                        p.getPaymentMethod().name(),
                        p.getPaymentStatus().name(),
                        p.getTransactionId(),
                        p.getPaymentDate(),
                        vendor.getId(),
                        vendor.getFullName(),
                        p.getVendorPayoutAmount() != null ? p.getVendorPayoutAmount() : p.getAmount()
                ))
                .toList();
    }

    private VendorOrderResponse toVendorOrderResponse(Order order, User vendor) {
        List<OrderItem> vendorItems = order.getOrderItems().stream()
                .filter(oi -> oi.getProduct() != null
                        && oi.getProduct().getVendor() != null
                        && oi.getProduct().getVendor().getId().equals(vendor.getId()))
                .toList();

        List<OrderItemResponse> itemDtos = vendorItems.stream()
                .map(oi -> new OrderItemResponse(
                        oi.getProduct().getId(),
                        oi.getProduct().getName(),
                        oi.getQuantity(),
                        oi.getPrice(),
                        oi.getSubtotal()
                ))
                .toList();

        BigDecimal vendorAmount = vendorItems.stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Address addr = order.getAddress();
        String shippingAddress = addr == null
                ? ""
                : String.format("%s, %s, %s, %s - %s (%s)",
                        addr.getFullName(),
                        addr.getAddressLine(),
                        addr.getCity(),
                        addr.getState(),
                        addr.getPincode(),
                        addr.getMobileNumber());

        Payment payment = paymentRepository.findByOrder(order).orElse(null);

        return new VendorOrderResponse(
                order.getId(),
                order.getUser().getFullName(),
                order.getUser().getEmail(),
                shippingAddress,
                vendorAmount,
                order.getStatus(),
                payment != null ? payment.getPaymentStatus().name() : "UNPAID",
                payment != null ? payment.getPaymentMethod().name() : "—",
                payment != null ? payment.getTransactionId() : "—",
                order.getOrderDate(),
                itemDtos
        );
    }

    private ProductResponse mapToResponse(Product product) {
        ProductResponse response = new ProductResponse();

        response.setId(product.getId());
        response.setName(product.getName());
        response.setBrandName(product.getBrand().getName());
        response.setCategoryName(product.getCategory().getName());
        response.setDescription(product.getDescription());
        response.setPrice(product.getPrice());
        response.setDiscountPercent(product.getDiscountPercent());

        if (product.getDiscountPercent() != null) {
            BigDecimal discount = product.getPrice()
                    .multiply(product.getDiscountPercent())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            response.setDiscountedPrice(product.getPrice().subtract(discount));
        } else {
            response.setDiscountedPrice(product.getPrice());
        }

        response.setStockQuantity(product.getStockQuantity());
        response.setSku(product.getSku());
        response.setGender(product.getGender() != null ? product.getGender().name() : null);
        response.setDialColor(product.getDialColor());
        response.setCaseMaterial(product.getCaseMaterial());
        response.setStrapMaterial(product.getStrapMaterial());
        response.setMovementType(product.getMovementType() != null ? product.getMovementType().name() : null);
        response.setWaterResistance(product.getWaterResistance());
        response.setWarrantyMonths(product.getWarrantyMonths());
        response.setImageUrl(product.getImageUrl());
        response.setIsFeatured(product.getIsFeatured());
        response.setIsActive(product.getIsActive());
        response.setCreatedAt(product.getCreatedAt());

        return response;
    }
}
