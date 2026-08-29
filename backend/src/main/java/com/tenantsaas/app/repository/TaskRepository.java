package com.tenantsaas.app.repository;

import com.tenantsaas.app.model.Task;
import com.tenantsaas.app.model.enums.TaskStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends MongoRepository<Task, String> {

    /** All tasks for an organization (ORG_ADMIN view). */
    List<Task> findByOrganizationId(String organizationId);

    /** Tasks assigned to a specific employee within an organization (EMPLOYEE view). */
    List<Task> findByOrganizationIdAndAssignedTo(String organizationId, String assignedTo);

    /**
     * Tenant-safe single task lookup.
     * Returns empty if the task doesn't belong to the given organization.
     * This is the critical cross-tenant prevention query.
     */
    Optional<Task> findByIdAndOrganizationId(String id, String organizationId);

    /** Count tasks by organization and status (dashboard stats). */
    long countByOrganizationIdAndStatus(String organizationId, TaskStatus status);

    /** Count all tasks for an organization. */
    long countByOrganizationId(String organizationId);

    /** Platform-wide count by status (super admin stats). */
    long countByStatus(TaskStatus status);

    /** Cascade delete — remove all tasks when an organization is deleted. */
    void deleteAllByOrganizationId(String organizationId);
}
