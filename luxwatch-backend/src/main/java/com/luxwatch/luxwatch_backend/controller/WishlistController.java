package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.AddToWishlistRequest;
import com.luxwatch.luxwatch_backend.dto.WishlistResponse;
import com.luxwatch.luxwatch_backend.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @PostMapping("/add")
    public ResponseEntity<WishlistResponse> addToWishlist(
            @RequestBody AddToWishlistRequest request) {

        return ResponseEntity.ok(
                wishlistService.addToWishlist(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<WishlistResponse>> getWishlist() {

        return ResponseEntity.ok(
                wishlistService.getWishlist()
        );
    }

    @DeleteMapping("/{wishlistItemId}")
    public ResponseEntity<String> removeWishlistItem(
            @PathVariable Long wishlistItemId) {

        wishlistService.removeWishlistItem(wishlistItemId);

        return ResponseEntity.ok("Wishlist item removed successfully");
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getWishlistCount() {

        return ResponseEntity.ok(
                wishlistService.getWishlistCount()
        );
    }
}