package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class ReviewResponse {

    private Long reviewId;
    private String userName;
    private String productName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}