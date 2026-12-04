package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.OrderResponse;
import com.luxwatch.luxwatch_backend.dto.PlaceOrderRequest;
import com.luxwatch.luxwatch_backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/place")
    public ResponseEntity<OrderResponse> placeOrder(
            @RequestBody PlaceOrderRequest request) {

        return ResponseEntity.ok(
                orderService.placeOrder(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getMyOrders() {

        return ResponseEntity.ok(
                orderService.getMyOrders()
        );
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderDetails(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.getOrderDetails(orderId)
        );
    }

    @PatchMapping("/cancel/{orderId}")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.cancelOrder(orderId)
        );
    }

    @GetMapping("/status/{orderId}")
    public ResponseEntity<String> getOrderStatus(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.getOrderStatus(orderId)
        );
    }

    @GetMapping("/admin")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {

        return ResponseEntity.ok(
                orderService.getAllOrders()
        );
    }
}