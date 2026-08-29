package com.tenantsaas.app.service;

import com.tenantsaas.app.dto.response.OrganizationResponse;
import com.tenantsaas.app.dto.response.PlatformStatsResponse;
import com.tenantsaas.app.dto.response.UserResponse;
import com.tenantsaas.app.exception.ResourceNotFoundException;
import com.tenantsaas.app.model.Organization;
import com.tenantsaas.app.model.enums.Role;
import com.tenantsaas.app.model.enums.TaskStatus;
import com.tenantsaas.app.repository.OrganizationRepository;
import com.tenantsaas.app.repository.TaskRepository;
import com.tenantsaas.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Platform administration service for SUPER_ADMIN.
 * These methods intentionally perform cross-tenant operations —
 * SUPER_ADMIN is the ONLY role allowed to do this.
 */
@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    /** Returns platform-wide aggregate statistics. */
    public PlatformStatsResponse getPlatformStats() {
        long totalOrgs = organizationRepository.count();
        long totalEmployees = userRepository.countByRole(Role.EMPLOYEE);
        long totalOrgAdmins = userRepository.countByRole(Role.ORG_ADMIN);
        long totalUsers = userRepository.count();

        long pending = taskRepository.countByStatus(TaskStatus.PENDING);
        long inProgress = taskRepository.countByStatus(TaskStatus.IN_PROGRESS);
        long completed = taskRepository.countByStatus(TaskStatus.COMPLETED);

        return PlatformStatsResponse.builder()
                .totalOrganizations(totalOrgs)
                .totalUsers(totalUsers)
                .totalEmployees(totalEmployees)
                .totalOrgAdmins(totalOrgAdmins)
                .totalTasksPending(pending)
                .totalTasksInProgress(inProgress)
                .totalTasksCompleted(completed)
                .totalTasks(pending + inProgress + completed)
                .build();
    }

    /** Returns all organizations with enriched employee/task counts. */
    public List<OrganizationResponse> getAllOrganizations() {
        return organizationRepository.findAll().stream()
                .map(org -> {
                    OrganizationResponse resp = OrganizationResponse.from(org);
                    resp.setEmployeeCount(userRepository.countByOrganizationId(org.getId()));
                    resp.setTaskCount(taskRepository.countByOrganizationId(org.getId()));
                    return resp;
                })
                .collect(Collectors.toList());
    }

    /** Returns details of a single organization by ID. */
    public OrganizationResponse getOrganization(String orgId) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found: " + orgId));
        OrganizationResponse resp = OrganizationResponse.from(org);
        resp.setEmployeeCount(userRepository.countByOrganizationId(orgId));
        resp.setTaskCount(taskRepository.countByOrganizationId(orgId));
        return resp;
    }

    /** Returns all users across all organizations (for platform admin monitoring). */
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * Deletes an organization and cascades to delete all its users and tasks.
     * This is a destructive operation — only SUPER_ADMIN can perform it.
     */
    @Transactional
    public void deleteOrganization(String orgId) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found: " + orgId));

        // Cascade: delete all tasks belonging to this org
        taskRepository.deleteAllByOrganizationId(orgId);

        // Cascade: delete all users (employees + admin) belonging to this org
        userRepository.deleteAllByOrganizationId(orgId);

        // Delete the organization itself
        organizationRepository.delete(org);
    }
}
