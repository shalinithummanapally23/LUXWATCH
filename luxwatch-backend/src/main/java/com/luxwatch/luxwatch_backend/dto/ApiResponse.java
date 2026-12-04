package com.luxwatch.luxwatch_backend.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApiResponse<T> {

    private int status;
    private boolean success;
    private String message;
    private T data;
    private PaginationResponse pagination;
    private LocalDateTime timestamp;

    // Success Response (Without Pagination)
    public ApiResponse(int status, boolean success, String message, T data) {
        this.status = status;
        this.success = success;
        this.message = message;
        this.data = data;
        this.pagination = null;
        this.timestamp = LocalDateTime.now();
    }

    // Success Response (With Pagination)
    public ApiResponse(int status,
                       boolean success,
                       String message,
                       T data,
                       PaginationResponse pagination) {

        this.status = status;
        this.success = success;
        this.message = message;
        this.data = data;
        this.pagination = pagination;
        this.timestamp = LocalDateTime.now();
    }

    // 200 OK
    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<>(200, true, message, data);
    }

    // 201 Created
    public static <T> ApiResponse<T> success(int status, String message, T data) {
        return new ApiResponse<>(status, true, message, data);
    }

    // Success With Pagination
    public static <T> ApiResponse<T> success(
            String message,
            T data,
            PaginationResponse pagination) {

        return new ApiResponse<>(
                200,
                true,
                message,
                data,
                pagination
        );
    }

    // Error Response
    public static <T> ApiResponse<T> error(int status, String message) {
        return new ApiResponse<>(status, false, message, null);
    }
}