package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.AddToWishlistRequest;
import com.luxwatch.luxwatch_backend.dto.WishlistResponse;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.Wishlist;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.repository.WishlistRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public WishlistResponse addToWishlist(AddToWishlistRequest request) {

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

        wishlistRepository.findByUserAndProduct(user, product)
                .ifPresent(w -> {
                    throw new RuntimeException("Product already exists in wishlist");
                });

        Wishlist wishlist = new Wishlist();
        wishlist.setUser(user);
        wishlist.setProduct(product);

        Wishlist savedWishlist = wishlistRepository.save(wishlist);

        return new WishlistResponse(
                savedWishlist.getId(),
                product.getId(),
                product.getName(),
                product.getBrand().getName(),
                product.getCategory().getName(),
                savedWishlist.getCreatedAt()
        );
    }

    public List<WishlistResponse> getWishlist() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        List<Wishlist> wishlistItems = wishlistRepository.findByUser(user);

        return wishlistItems.stream()
                .map(item -> new WishlistResponse(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getProduct().getBrand().getName(),
                        item.getProduct().getCategory().getName(),
                        item.getCreatedAt()
                ))
                .toList();
    }
    public void removeWishlistItem(Long wishlistItemId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Wishlist wishlist = wishlistRepository.findById(wishlistItemId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Wishlist item not found"));

        if (!wishlist.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized to remove this wishlist item");
        }

        wishlistRepository.delete(wishlist);
    }

    public Long getWishlistCount() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return wishlistRepository.countByUser(user);
    }
}