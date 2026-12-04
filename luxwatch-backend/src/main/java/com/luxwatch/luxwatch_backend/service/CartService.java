package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.AddToCartRequest;
import com.luxwatch.luxwatch_backend.dto.CartResponse;
import com.luxwatch.luxwatch_backend.dto.CartSummaryResponse;
import com.luxwatch.luxwatch_backend.dto.UpdateCartRequest;
import com.luxwatch.luxwatch_backend.entity.Cart;
import com.luxwatch.luxwatch_backend.entity.CartItem;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.CartItemRepository;
import com.luxwatch.luxwatch_backend.repository.CartRepository;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public CartResponse addToCart(AddToCartRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        if (!Boolean.TRUE.equals(product.getIsActive())) {
            throw new RuntimeException("Product is not available");
        }

        if (product.getStockQuantity() <= 0) {
            throw new RuntimeException("Product is out of stock");
        }

        if (request.getQuantity() <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        Cart cart = cartRepository.findByUser(user).orElse(null);

        if (cart == null) {
            cart = new Cart();
            cart.setUser(user);
            cart = cartRepository.save(cart);
        }

        CartItem cartItem = cartItemRepository
                .findByCartAndProduct(cart, product)
                .orElse(null);

        if (cartItem != null) {

            int quantity = cartItem.getQuantity() + request.getQuantity();

            if (quantity > product.getStockQuantity()) {
                throw new RuntimeException("Insufficient stock");
            }

            cartItem.setQuantity(quantity);

            cartItem.setSubtotal(
                    cartItem.getPrice().multiply(BigDecimal.valueOf(quantity))
            );

        } else {

            cartItem = new CartItem();

            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(request.getQuantity());
            cartItem.setPrice(product.getPrice());

            cartItem.setSubtotal(
                    product.getPrice()
                            .multiply(BigDecimal.valueOf(request.getQuantity()))
            );
        }

        CartItem savedItem = cartItemRepository.save(cartItem);

        return new CartResponse(
                savedItem.getId(),
                savedItem.getProduct().getId(),
                savedItem.getProduct().getName(),
                savedItem.getQuantity(),
                savedItem.getPrice(),
                savedItem.getSubtotal()
        );
    }

    public List<CartResponse> getCart() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        return cartItemRepository.findByCart(cart)
                .stream()
                .map(item -> new CartResponse(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPrice(),
                        item.getSubtotal()
                ))
                .toList();
    }

    public CartResponse updateQuantity(Long cartItemId,
                                       UpdateCartRequest request) {

        if (request.getQuantity() <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart Item not found"));

        if (request.getQuantity() >
                cartItem.getProduct().getStockQuantity()) {

            throw new RuntimeException("Insufficient stock");
        }

        cartItem.setQuantity(request.getQuantity());

        cartItem.setSubtotal(
                cartItem.getPrice()
                        .multiply(BigDecimal.valueOf(request.getQuantity()))
        );

        CartItem updatedItem = cartItemRepository.save(cartItem);

        return new CartResponse(
                updatedItem.getId(),
                updatedItem.getProduct().getId(),
                updatedItem.getProduct().getName(),
                updatedItem.getQuantity(),
                updatedItem.getPrice(),
                updatedItem.getSubtotal()
        );
    }

    @Transactional
    public void removeItem(Long cartItemId) {

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart Item not found"));

        cartItemRepository.delete(cartItem);
    }

    @Transactional
    public void clearCart() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        cartItemRepository.deleteByCart(cart);
    }

    public CartSummaryResponse getCartSummary() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        List<CartItem> cartItems = cartItemRepository.findByCart(cart);

        int totalProducts = cartItems.size();

        int totalQuantity = cartItems.stream()
                .mapToInt(CartItem::getQuantity)
                .sum();

        BigDecimal totalAmount = cartItems.stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartSummaryResponse(
                user.getId(),
                totalProducts,
                totalQuantity,
                totalAmount
        );
    }

    public Long getCartCount() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart not found"));

        return cartItemRepository.countByCart(cart);
    }
}