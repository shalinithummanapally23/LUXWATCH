package com.luxwatch.luxwatch_backend.dto;

import com.luxwatch.luxwatch_backend.entity.Order;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class OrderResponse {

    private Long orderId;
    private Long userId;
    private String customerName;
    private BigDecimal totalAmount;
    private Order.OrderStatus status;
    private LocalDateTime orderDate;
    private List<OrderItemResponse> items;
}