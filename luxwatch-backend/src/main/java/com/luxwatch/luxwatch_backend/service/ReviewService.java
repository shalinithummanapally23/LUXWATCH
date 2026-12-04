package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.ReviewRequest;
import com.luxwatch.luxwatch_backend.dto.ReviewResponse;
import com.luxwatch.luxwatch_backend.entity.Product;
import com.luxwatch.luxwatch_backend.entity.Review;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.ProductRepository;
import com.luxwatch.luxwatch_backend.repository.ReviewRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import com.luxwatch.luxwatch_backend.security.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public ReviewResponse addReview(ReviewRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        boolean alreadyReviewed = reviewRepository.findByUser(user)
                .stream()
                .anyMatch(review ->
                        review.getProduct().getId().equals(product.getId()));

        if (alreadyReviewed) {
            throw new RuntimeException(
                    "You have already reviewed this product");
        }

        Review review = new Review();

        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review savedReview = reviewRepository.save(review);

        return new ReviewResponse(
                savedReview.getId(),
                user.getFullName(),
                product.getName(),
                savedReview.getRating(),
                savedReview.getComment(),
                savedReview.getCreatedAt()
        );
    }

    public List<ReviewResponse> getProductReviews(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        return reviewRepository.findByProduct(product)
                .stream()
                .map(review -> new ReviewResponse(
                        review.getId(),
                        review.getUser().getFullName(),
                        review.getProduct().getName(),
                        review.getRating(),
                        review.getComment(),
                        review.getCreatedAt()
                ))
                .toList();
    }
    public List<ReviewResponse> getMyReviews() {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return reviewRepository.findByUser(user)
                .stream()
                .map(review -> new ReviewResponse(
                        review.getId(),
                        review.getUser().getFullName(),
                        review.getProduct().getName(),
                        review.getRating(),
                        review.getComment(),
                        review.getCreatedAt()
                ))
                .toList();
    }

    public ReviewResponse updateReview(Long reviewId,
                                       ReviewRequest request) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Review not found"));

        if (!review.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review updatedReview = reviewRepository.save(review);

        return new ReviewResponse(
                updatedReview.getId(),
                updatedReview.getUser().getFullName(),
                updatedReview.getProduct().getName(),
                updatedReview.getRating(),
                updatedReview.getComment(),
                updatedReview.getCreatedAt()
        );
    }

    public void deleteReview(Long reviewId) {

        String email = SecurityUtil.getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Review not found"));

        if (!review.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not authorized");
        }

        reviewRepository.delete(review);
    }
}