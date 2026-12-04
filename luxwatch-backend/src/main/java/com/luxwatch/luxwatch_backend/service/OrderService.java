package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.OrderItemResponse;
import com.luxwatch.luxwatch_backend.dto.OrderResponse;
import com.luxwatch.luxwatch_backend.dto.PlaceOrderRequest;
import com.luxwatch.luxwatch_backend.entity.*;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.*;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    @Transactional
    public OrderResponse placeOrder(PlaceOrderRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized to use this address");
        }

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        List<CartItem> cartItems = cartItemRepository.findByCart(cart);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {

            Product product = cartItem.getProduct();

            if (!Boolean.TRUE.equals(product.getIsActive())) {
                throw new RuntimeException(product.getName() + " is unavailable");
            }

            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new RuntimeException(
                        "Insufficient stock for " + product.getName()
                );
            }

            totalAmount = totalAmount.add(cartItem.getSubtotal());
        }

        Order order = new Order();

        order.setUser(user);
        order.setAddress(address);
        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        List<OrderItemResponse> orderItems = new ArrayList<>();

        for (CartItem cartItem : cartItems) {

            Product product = cartItem.getProduct();

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(savedOrder);
            orderItem.setProduct(product);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getPrice());
            orderItem.setSubtotal(cartItem.getSubtotal());

            orderItemRepository.save(orderItem);

            product.setStockQuantity(
                    product.getStockQuantity() - cartItem.getQuantity()
            );

            productRepository.save(product);

            orderItems.add(
                    new OrderItemResponse(
                            product.getId(),
                            product.getName(),
                            cartItem.getQuantity(),
                            cartItem.getPrice(),
                            cartItem.getSubtotal()
                    )
            );
        }

        cartItemRepository.deleteByCart(cart);

        log.info("Order Created Successfully : {}", savedOrder.getId());

        return new OrderResponse(
                savedOrder.getId(),
                user.getId(),
                user.getFullName(),
                savedOrder.getTotalAmount(),
                savedOrder.getStatus(),
                savedOrder.getOrderDate(),
                orderItems
        );
    }
    public List<OrderResponse> getMyOrders() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        List<Order> orders = orderRepository.findByUser(user);

        return orders.stream().map(order -> {

            List<OrderItemResponse> items = order.getOrderItems().stream()
                    .map(item -> new OrderItemResponse(
                            item.getProduct().getId(),
                            item.getProduct().getName(),
                            item.getQuantity(),
                            item.getPrice(),
                            item.getSubtotal()
                    ))
                    .toList();

            return new OrderResponse(
                    order.getId(),
                    user.getId(),
                    user.getFullName(),
                    order.getTotalAmount(),
                    order.getStatus(),
                    order.getOrderDate(),
                    items
            );

        }).toList();
    }

    public OrderResponse getOrderDetails(Long orderId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        List<OrderItemResponse> items = order.getOrderItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPrice(),
                        item.getSubtotal()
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
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        if (order.getStatus() == Order.OrderStatus.DELIVERED) {
            throw new RuntimeException("Delivered order cannot be cancelled");
        }

        order.setStatus(Order.OrderStatus.CANCELLED);

        for (OrderItem item : order.getOrderItems()) {

            Product product = item.getProduct();

            product.setStockQuantity(
                    product.getStockQuantity() + item.getQuantity()
            );

            productRepository.save(product);
        }

        Order updatedOrder = orderRepository.save(order);

        List<OrderItemResponse> items = updatedOrder.getOrderItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPrice(),
                        item.getSubtotal()
                ))
                .toList();

        return new OrderResponse(
                updatedOrder.getId(),
                updatedOrder.getUser().getId(),
                updatedOrder.getUser().getFullName(),
                updatedOrder.getTotalAmount(),
                updatedOrder.getStatus(),
                updatedOrder.getOrderDate(),
                items
        );
    }

    public String getOrderStatus(Long orderId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        return order.getStatus().name();
    }

    public List<OrderResponse> getAllOrders() {

        List<Order> orders = orderRepository.findAll();

        return orders.stream().map(order -> {

            List<OrderItemResponse> items = order.getOrderItems().stream()
                    .map(item -> new OrderItemResponse(
                            item.getProduct().getId(),
                            item.getProduct().getName(),
                            item.getQuantity(),
                            item.getPrice(),
                            item.getSubtotal()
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
}