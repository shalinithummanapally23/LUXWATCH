package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.VendorProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VendorProfileRepository extends JpaRepository<VendorProfile, Long> {

    Optional<VendorProfile> findByVendor(User vendor);

    boolean existsByVendor(User vendor);

}