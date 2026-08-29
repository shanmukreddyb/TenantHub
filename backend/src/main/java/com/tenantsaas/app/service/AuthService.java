package com.tenantsaas.app.service;

import com.tenantsaas.app.dto.request.LoginRequest;
import com.tenantsaas.app.dto.request.RegisterRequest;
import com.tenantsaas.app.dto.response.AuthResponse;
import com.tenantsaas.app.dto.response.UserResponse;
import com.tenantsaas.app.exception.ConflictException;
import com.tenantsaas.app.model.Organization;
import com.tenantsaas.app.model.User;
import com.tenantsaas.app.model.enums.Role;
import com.tenantsaas.app.repository.OrganizationRepository;
import com.tenantsaas.app.repository.UserRepository;
import com.tenantsaas.app.security.JwtTokenProvider;
import com.tenantsaas.app.security.UserPrincipal;
import com.tenantsaas.app.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    /**
     * One-step registration: creates an Organization + ORG_ADMIN atomically.
     * The new admin is immediately authenticated and a JWT is returned.
     */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Check for duplicate email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already registered: " + request.getEmail());
        }

        // Check for duplicate organization name
        if (organizationRepository.existsByName(request.getOrganizationName())) {
            throw new ConflictException("Organization name already exists: " + request.getOrganizationName());
        }

        // Create the organization first (we need its ID for the user)
        Organization organization = Organization.builder()
                .name(request.getOrganizationName())
                .build();
        organization = organizationRepository.save(organization);

        // Create the ORG_ADMIN user linked to this organization
        User admin = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ORG_ADMIN)
                .organizationId(organization.getId())
                .build();
        admin = userRepository.save(admin);

        // Update organization.createdBy now that we have the admin's ID
        organization.setCreatedBy(admin.getId());
        organizationRepository.save(organization);

        // Generate JWT for immediate login
        UserPrincipal principal = new UserPrincipal(admin);
        String token = jwtTokenProvider.generateToken(principal);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .user(UserResponse.from(admin))
                .build();
    }

    /**
     * Authenticates a user by email/password and returns a JWT.
     * AuthenticationManager calls EmailUserDetailsService (loads by email) for validation.
     * The resulting Authentication principal is a UserPrincipal.
     */
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        // Principal is UserPrincipal, populated by EmailUserDetailsService
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtTokenProvider.generateToken(principal);

        // Fetch full user for response (to get updatedAt etc.)
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new IllegalStateException("User not found after authentication"));

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .user(UserResponse.from(user))
                .build();
    }

    /** Returns the profile of the currently authenticated user. */
    public UserResponse getCurrentUserProfile() {
        String userId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found in database"));
        return UserResponse.from(user);
    }
}
