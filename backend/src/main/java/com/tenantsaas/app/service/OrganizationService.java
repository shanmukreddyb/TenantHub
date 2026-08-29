package com.tenantsaas.app.service;

import com.tenantsaas.app.dto.request.UpdateOrganizationRequest;
import com.tenantsaas.app.dto.response.OrganizationResponse;
import com.tenantsaas.app.exception.ConflictException;
import com.tenantsaas.app.exception.ResourceNotFoundException;
import com.tenantsaas.app.model.Organization;
import com.tenantsaas.app.model.enums.TaskStatus;
import com.tenantsaas.app.repository.OrganizationRepository;
import com.tenantsaas.app.repository.TaskRepository;
import com.tenantsaas.app.repository.UserRepository;
import com.tenantsaas.app.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    /**
     * Returns the current ORG_ADMIN's organization with enriched stats.
     * organizationId comes from the JWT, never from the client.
     */
    public OrganizationResponse getMyOrganization() {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        OrganizationResponse response = OrganizationResponse.from(org);
        response.setEmployeeCount(userRepository.countByOrganizationId(orgId));
        response.setTaskCount(taskRepository.countByOrganizationId(orgId));
        return response;
    }

    /**
     * Updates the current ORG_ADMIN's organization name.
     */
    public OrganizationResponse updateMyOrganization(UpdateOrganizationRequest request) {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        // Check name uniqueness (only if actually changing)
        if (!org.getName().equals(request.getName()) &&
                organizationRepository.existsByName(request.getName())) {
            throw new ConflictException("Organization name already exists: " + request.getName());
        }

        org.setName(request.getName());
        org = organizationRepository.save(org);

        OrganizationResponse response = OrganizationResponse.from(org);
        response.setEmployeeCount(userRepository.countByOrganizationId(orgId));
        response.setTaskCount(taskRepository.countByOrganizationId(orgId));
        return response;
    }
}
