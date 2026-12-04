package com.luxwatch.luxwatch_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class VendorDashboardResponse {

    private String vendorName;
    private Long totalProducts;
    private Long pendingOrders;
    private Long deliveredOrders;
    private BigDecimal totalEarnings;

    public VendorDashboardResponse(String vendorName, Long totalProducts) {
        this.vendorName = vendorName;
        this.totalProducts = totalProducts;
        this.pendingOrders = 0L;
        this.deliveredOrders = 0L;
        this.totalEarnings = BigDecimal.ZERO;
    }
}
