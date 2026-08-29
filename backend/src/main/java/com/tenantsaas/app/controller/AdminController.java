package com.tenantsaas.app.controller;

import com.tenantsaas.app.dto.response.OrganizationResponse;
import com.tenantsaas.app.dto.response.PlatformStatsResponse;
import com.tenantsaas.app.dto.response.UserResponse;
import com.tenantsaas.app.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/administrator")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')") // All endpoints require SUPER_ADMIN
public class AdminController {

    private final AdminService adminService;

    /** GET /api/administrator/stats — platform-wide aggregate statistics */
    @GetMapping("/stats")
    public ResponseEntity<PlatformStatsResponse> getPlatformStats() {
        return ResponseEntity.ok(adminService.getPlatformStats());
    }

    /** GET /api/administrator/organizations — all organizations with counts */
    @GetMapping("/organizations")
    public ResponseEntity<List<OrganizationResponse>> getAllOrganizations() {
        return ResponseEntity.ok(adminService.getAllOrganizations());
    }

    /** GET /api/administrator/organizations/{id} — single organization detail */
    @GetMapping("/organizations/{id}")
    public ResponseEntity<OrganizationResponse> getOrganization(@PathVariable String id) {
        return ResponseEntity.ok(adminService.getOrganization(id));
    }

    /** GET /api/administrator/users — all users across the platform */
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    /**
     * DELETE /api/administrator/organizations/{id}
     * Cascades: deletes all users and tasks belonging to the org.
     */
    @DeleteMapping("/organizations/{id}")
    public ResponseEntity<Void> deleteOrganization(@PathVariable String id) {
        adminService.deleteOrganization(id);
        return ResponseEntity.noContent().build();
    }
}
