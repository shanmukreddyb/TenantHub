package com.tenantsaas.app.service;

import com.tenantsaas.app.dto.request.CreateTaskRequest;
import com.tenantsaas.app.dto.request.UpdateTaskRequest;
import com.tenantsaas.app.dto.response.TaskResponse;
import com.tenantsaas.app.exception.ResourceNotFoundException;
import com.tenantsaas.app.exception.TenantAccessDeniedException;
import com.tenantsaas.app.model.Task;
import com.tenantsaas.app.model.enums.Role;
import com.tenantsaas.app.model.enums.TaskStatus;
import com.tenantsaas.app.repository.TaskRepository;
import com.tenantsaas.app.repository.UserRepository;
import com.tenantsaas.app.security.UserPrincipal;
import com.tenantsaas.app.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    /**
     * Returns tasks based on the caller's role:
     * - ORG_ADMIN: all tasks in the organization
     * - EMPLOYEE: only tasks assigned to themselves
     *
     * organizationId always comes from the JWT.
     */
    public List<TaskResponse> getTasks() {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        String orgId = currentUser.getOrganizationId();

        List<Task> tasks;
        if (currentUser.getRole() == Role.ORG_ADMIN) {
            tasks = taskRepository.findByOrganizationId(orgId);
        } else {
            // EMPLOYEE: assigned-only
            tasks = taskRepository.findByOrganizationIdAndAssignedTo(orgId, currentUser.getId());
        }

        return tasks.stream().map(TaskResponse::from).collect(Collectors.toList());
    }

    /**
     * Returns a single task.
     * Tenant-safe: uses findByIdAndOrganizationId so cross-org access returns 404.
     * EMPLOYEE additionally can only see their own assigned task.
     */
    public TaskResponse getTask(String taskId) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        String orgId = currentUser.getOrganizationId();

        Task task = taskRepository.findByIdAndOrganizationId(taskId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));

        // Extra check: employee can only see their own task
        if (currentUser.getRole() == Role.EMPLOYEE &&
                !currentUser.getId().equals(task.getAssignedTo())) {
            throw new ResourceNotFoundException("Task not found: " + taskId);
        }

        return TaskResponse.from(task);
    }

    /**
     * Creates a new task within the current org.
     * organizationId is injected server-side — never accepted from the client.
     * Validates that the assignee belongs to the same org.
     */
    public TaskResponse createTask(CreateTaskRequest request) {
        String orgId = SecurityUtils.getCurrentOrganizationId();

        // Validate that the assigned employee belongs to this organization
        userRepository.findByIdAndOrganizationId(request.getAssignedTo(), orgId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found in this organization: " + request.getAssignedTo()));

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .assignedTo(request.getAssignedTo())
                .organizationId(orgId) // ALWAYS server-set
                .status(TaskStatus.PENDING)
                .dueDate(request.getDueDate())
                .build();

        task = taskRepository.save(task);
        return TaskResponse.from(task);
    }

    /**
     * Updates a task.
     *
     * ORG_ADMIN: can update all fields including reassignment.
     * EMPLOYEE: can only update status, submissionNotes, and submissionLink
     *           for tasks assigned to themselves.
     *
     * Tenant isolation enforced via findByIdAndOrganizationId.
     */
    public TaskResponse updateTask(String taskId, UpdateTaskRequest request) {
        UserPrincipal currentUser = SecurityUtils.getCurrentUser();
        String orgId = currentUser.getOrganizationId();

        Task task = taskRepository.findByIdAndOrganizationId(taskId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));

        if (currentUser.getRole() == Role.EMPLOYEE) {
            // Employee can only update their own assigned task
            if (!currentUser.getId().equals(task.getAssignedTo())) {
                throw new ResourceNotFoundException("Task not found: " + taskId);
            }
            // Employee can only update: status, submissionNotes, submissionLink
            if (request.getStatus() != null) {
                task.setStatus(request.getStatus());
            }
            if (StringUtils.hasText(request.getSubmissionNotes())) {
                task.setSubmissionNotes(request.getSubmissionNotes());
            }
            if (StringUtils.hasText(request.getSubmissionLink())) {
                task.setSubmissionLink(request.getSubmissionLink());
            }
        } else {
            // ORG_ADMIN: can update all fields
            if (StringUtils.hasText(request.getTitle())) {
                task.setTitle(request.getTitle());
            }
            if (StringUtils.hasText(request.getDescription())) {
                task.setDescription(request.getDescription());
            }
            if (request.getStatus() != null) {
                task.setStatus(request.getStatus());
            }
            if (request.getDueDate() != null) {
                task.setDueDate(request.getDueDate());
            }
            if (StringUtils.hasText(request.getSubmissionNotes())) {
                task.setSubmissionNotes(request.getSubmissionNotes());
            }
            if (StringUtils.hasText(request.getSubmissionLink())) {
                task.setSubmissionLink(request.getSubmissionLink());
            }
            // Reassignment: validate new assignee belongs to same org
            if (StringUtils.hasText(request.getAssignedTo())) {
                userRepository.findByIdAndOrganizationId(request.getAssignedTo(), orgId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Employee not found in this organization: " + request.getAssignedTo()));
                task.setAssignedTo(request.getAssignedTo());
            }
        }

        task = taskRepository.save(task);
        return TaskResponse.from(task);
    }

    /**
     * Deletes a task. ORG_ADMIN only.
     * Tenant isolation enforced via findByIdAndOrganizationId.
     */
    public void deleteTask(String taskId) {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        Task task = taskRepository.findByIdAndOrganizationId(taskId, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        taskRepository.delete(task);
    }
}
