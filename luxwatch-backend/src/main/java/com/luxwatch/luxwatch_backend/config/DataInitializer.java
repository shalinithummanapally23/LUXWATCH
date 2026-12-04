package com.luxwatch.luxwatch_backend.config;

import com.luxwatch.luxwatch_backend.entity.Brand;
import com.luxwatch.luxwatch_backend.entity.Category;
import com.luxwatch.luxwatch_backend.entity.User;
import com.luxwatch.luxwatch_backend.repository.BrandRepository;
import com.luxwatch.luxwatch_backend.repository.CategoryRepository;
import com.luxwatch.luxwatch_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {

        List<User> existingAdmins = userRepository.findByRole(User.Role.ADMIN);
        if (existingAdmins.isEmpty()) {
            User admin = new User();
            admin.setFullName("System Administrator");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(User.Role.ADMIN);
            admin.setStatus(User.Status.APPROVED);
            admin.setPhoneNumber("9391585557");
            admin.setAddress("LuxWatch Head Office");
            userRepository.save(admin);
            System.out.println("Default Single Admin Created Successfully...");
        } else {
            User admin = existingAdmins.get(0);
            if (!admin.getEmail().equalsIgnoreCase(adminEmail) && !userRepository.existsByEmail(adminEmail)) {
                admin.setEmail(adminEmail);
            }
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setStatus(User.Status.APPROVED);
            admin.setIsBlocked(false);
            userRepository.save(admin);
            System.out.println("Single Admin synced with configured credentials...");
        }

        if (brandRepository.count() == 0) {
            List<String[]> defaultBrands = List.of(
                    new String[]{"Rolex", "Switzerland", "Crown of Geneva horology since 1905"},
                    new String[]{"Omega", "Switzerland", "Precision chronometers & Moonwatch heritage"},
                    new String[]{"Patek Philippe", "Switzerland", "Generational haute horlogerie masterworks"},
                    new String[]{"TAG Heuer", "Switzerland", "Avant-garde motorsport chronographs"},
                    new String[]{"Cartier", "France", "Royal jeweller and iconic watchmaker"},
                    new String[]{"Tissot", "Switzerland", "Innovators by tradition since 1853"}
            );
            for (String[] b : defaultBrands) {
                Brand brand = new Brand();
                brand.setName(b[0]);
                brand.setCountryOfOrigin(b[1]);
                brand.setDescription(b[2]);
                brand.setIsActive(true);
                brandRepository.save(brand);
            }
        }

        if (categoryRepository.count() == 0) {
            List<String[]> defaultCats = List.of(
                    new String[]{"Luxury Heritage", "Iconic mechanical movements crafted in Geneva.", "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600&auto=format&fit=crop&q=75"},
                    new String[]{"Chronograph & Sport", "Precision tachymeters & dive bezels.", "https://images.unsplash.com/photo-1547996160-01c1722683a1?w=600&auto=format&fit=crop&q=75"},
                    new String[]{"Rose & Dress Editions", "Sculpted rose gold cases & mother-of-pearl.", "https://images.unsplash.com/photo-1509941943102-10c232535736?w=600&auto=format&fit=crop&q=75"},
                    new String[]{"Limited Collectors", "Rare numbered editions with sapphire backs.", "https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=600&auto=format&fit=crop&q=75"}
            );
            for (String[] c : defaultCats) {
                Category cat = new Category();
                cat.setName(c[0]);
                cat.setDescription(c[1]);
                cat.setImageUrl(c[2]);
                cat.setIsActive(true);
                categoryRepository.save(cat);
            }
        }
    }
}
