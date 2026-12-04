package com.luxwatch.luxwatch_backend.repository;

import com.luxwatch.luxwatch_backend.entity.ApplicationStatus;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.entity.VendorApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VendorApplicationRepository extends JpaRepository<VendorApplication, Long> {

    Optional<VendorApplication> findByVendor(User vendor);

    boolean existsByVendor(User vendor);

    List<VendorApplication> findByStatus(ApplicationStatus status);
}