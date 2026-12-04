package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.AddToCartRequest;
import com.luxwatch.luxwatch_backend.dto.CartResponse;
import com.luxwatch.luxwatch_backend.dto.CartSummaryResponse;
import com.luxwatch.luxwatch_backend.dto.UpdateCartRequest;
import com.luxwatch.luxwatch_backend.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping("/add")
    public ResponseEntity<CartResponse> addToCart(
            @RequestBody AddToCartRequest request) {

        return ResponseEntity.ok(cartService.addToCart(request));
    }

    @GetMapping
    public ResponseEntity<List<CartResponse>> getCart() {
        return ResponseEntity.ok(cartService.getCart());
    }

    @PutMapping("/item/{cartItemId}")
    public ResponseEntity<CartResponse> updateQuantity(
            @PathVariable Long cartItemId,
            @RequestBody UpdateCartRequest request) {

        return ResponseEntity.ok(
                cartService.updateQuantity(cartItemId, request));
    }

    @DeleteMapping("/item/{cartItemId}")
    public ResponseEntity<String> removeItem(
            @PathVariable Long cartItemId) {

        cartService.removeItem(cartItemId);
        return ResponseEntity.ok("Item removed from cart successfully");
    }

    @DeleteMapping("/clear")
    public ResponseEntity<String> clearCart() {

        cartService.clearCart();
        return ResponseEntity.ok("Cart cleared successfully");
    }

    @GetMapping("/summary")
    public ResponseEntity<CartSummaryResponse> getCartSummary() {
        return ResponseEntity.ok(cartService.getCartSummary());
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getCartCount() {
        return ResponseEntity.ok(cartService.getCartCount());
    }
}