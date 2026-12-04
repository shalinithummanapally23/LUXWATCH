package com.luxwatch.luxwatch_backend.dto;

import com.luxwatch.luxwatch_backend.entity.Order;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class VendorOrderResponse {

    private Long orderId;
    private String customerName;
    private String customerEmail;
    private String shippingAddress;
    private BigDecimal vendorAmount;
    private Order.OrderStatus status;
    private String paymentStatus;
    private String paymentMethod;
    private String transactionId;
    private LocalDateTime orderDate;
    private List<OrderItemResponse> items;
}
