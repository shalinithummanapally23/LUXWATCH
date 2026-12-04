package com.luxwatch.luxwatch_backend.service;

import com.luxwatch.luxwatch_backend.dto.BrandRequest;
import com.luxwatch.luxwatch_backend.dto.BrandResponse;
import com.luxwatch.luxwatch_backend.entity.Brand;
import com.luxwatch.luxwatch_backend.exception.DuplicateResourceException;
import com.luxwatch.luxwatch_backend.exception.ResourceNotFoundException;
import com.luxwatch.luxwatch_backend.repository.BrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BrandService {

    private final BrandRepository brandRepository;

    public BrandResponse createBrand(BrandRequest request) {

        if (brandRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Brand already exists with name: " + request.getName());
        }

        Brand brand = new Brand();
        brand.setName(request.getName());
        brand.setCountryOfOrigin(request.getCountryOfOrigin());
        brand.setLogoUrl(request.getLogoUrl());
        brand.setDescription(request.getDescription());
        brand.setIsActive(true);

        Brand saved = brandRepository.save(brand);

        return mapToResponse(saved);
    }

    public List<BrandResponse> getAllActiveBrands() {
        return brandRepository.findByIsActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<BrandResponse> getAllBrands() {
        return brandRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public BrandResponse getBrandById(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));

        return mapToResponse(brand);
    }

    public BrandResponse updateBrand(Long id, BrandRequest request) {

        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));

        brand.setName(request.getName());
        brand.setCountryOfOrigin(request.getCountryOfOrigin());
        brand.setLogoUrl(request.getLogoUrl());
        brand.setDescription(request.getDescription());

        Brand updated = brandRepository.save(brand);

        return mapToResponse(updated);
    }

    public void deactivateBrand(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));

        brand.setIsActive(false);
        brandRepository.save(brand);
    }

    private BrandResponse mapToResponse(Brand brand) {
        return new BrandResponse(
                brand.getId(),
                brand.getName(),
                brand.getCountryOfOrigin(),
                brand.getLogoUrl(),
                brand.getDescription(),
                brand.getIsActive()
        );
    }
}