package com.luxwatch.luxwatch_backend.controller;

import com.luxwatch.luxwatch_backend.dto.ProductRequest;
import com.luxwatch.luxwatch_backend.dto.ProductResponse;
import com.luxwatch.luxwatch_backend.service.VendorProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendor/products")
@RequiredArgsConstructor
public class VendorProductController {

    private final VendorProductService vendorProductService;

    @PostMapping
    public ProductResponse addProduct(@Valid @RequestBody ProductRequest request) {
        return vendorProductService.addProduct(request);
    }

    @GetMapping
    public List<ProductResponse> getMyProducts() {
        return vendorProductService.getMyProducts();
    }

    @PutMapping("/{id}")
    public ProductResponse updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {

        return vendorProductService.updateProduct(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteProduct(@PathVariable Long id) {
        return vendorProductService.deleteProduct(id);
    }

    @PutMapping("/{id}/stock/{stock}")
    public ProductResponse updateStock(
            @PathVariable Long id,
            @PathVariable Integer stock) {

        return vendorProductService.updateStock(id, stock);
    }

    @PutMapping("/{id}/activate")
    public ProductResponse activateProduct(@PathVariable Long id) {
        return vendorProductService.activateProduct(id);
    }

    @PutMapping("/{id}/deactivate")
    public ProductResponse deactivateProduct(@PathVariable Long id) {
        return vendorProductService.deactivateProduct(id);
    }
}