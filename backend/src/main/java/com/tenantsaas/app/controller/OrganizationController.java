package com.tenantsaas.app.controller;

import com.tenantsaas.app.dto.request.UpdateOrganizationRequest;
import com.tenantsaas.app.dto.response.OrganizationResponse;
import com.tenantsaas.app.service.OrganizationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    /**
     * GET /api/organizations/me
     * Returns the current ORG_ADMIN's organization with stats.
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<OrganizationResponse> getMyOrganization() {
        return ResponseEntity.ok(organizationService.getMyOrganization());
    }

    /**
     * PUT /api/organizations/me
     * Updates the current ORG_ADMIN's organization name.
     */
    @PutMapping("/me")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<OrganizationResponse> updateMyOrganization(
            @Valid @RequestBody UpdateOrganizationRequest request) {
        return ResponseEntity.ok(organizationService.updateMyOrganization(request));
    }
}
