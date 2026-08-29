package com.tenantsaas.app.config;

import com.tenantsaas.app.model.User;
import com.tenantsaas.app.model.enums.Role;
import com.tenantsaas.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the SUPER_ADMIN user on application startup if one doesn't exist.
 *
 * Credentials are read from environment variables (SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD).
 * There is NO public API endpoint for creating a super admin.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class SuperAdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.super-admin.email}")
    private String superAdminEmail;

    @Value("${app.super-admin.password}")
    private String superAdminPassword;

    @Override
    public void run(String... args) {
        if (userRepository.findByEmail(superAdminEmail).isEmpty()) {
            User superAdmin = User.builder()
                    .name("Platform Super Admin")
                    .email(superAdminEmail)
                    .password(passwordEncoder.encode(superAdminPassword))
                    .role(Role.SUPER_ADMIN)
                    .organizationId(null) // Super admin is platform-level, no org
                    .build();

            userRepository.save(superAdmin);
            log.info("Super Admin seeded successfully with email: {}", superAdminEmail);
        } else {
            log.info("Super Admin already exists — skipping seed.");
        }
    }
}
