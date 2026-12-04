package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AdminDashboardResponse {

    private Long totalCustomers;

    private Long totalVendors;

    private Long pendingVendors;

    private Long approvedVendors;

    private Long totalProducts;

    private Long totalOrders;

    private Long totalPayments;

    private Long totalReviews;
}