package com.tenantsaas.app.util;

import com.tenantsaas.app.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Utility for safely extracting the current authenticated user from the
 * Spring Security context within services.
 *
 * Always use this rather than trusting client-supplied identifiers.
 */
public class SecurityUtils {

    private SecurityUtils() {}

    /**
     * Returns the currently authenticated UserPrincipal.
     * @throws IllegalStateException if called outside an authenticated context
     */
    public static UserPrincipal getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof UserPrincipal)) {
            throw new IllegalStateException("No authenticated user in security context");
        }
        return (UserPrincipal) auth.getPrincipal();
    }

    /**
     * Convenience method to get the current user's organizationId.
     * Returns null for SUPER_ADMIN (platform-level users have no org).
     */
    public static String getCurrentOrganizationId() {
        return getCurrentUser().getOrganizationId();
    }

    /** Returns the current user's ID (MongoDB _id string). */
    public static String getCurrentUserId() {
        return getCurrentUser().getId();
    }
}
