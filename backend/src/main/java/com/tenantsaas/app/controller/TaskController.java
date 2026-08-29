package com.tenantsaas.app.controller;

import com.tenantsaas.app.dto.request.CreateTaskRequest;
import com.tenantsaas.app.dto.request.UpdateTaskRequest;
import com.tenantsaas.app.dto.response.TaskResponse;
import com.tenantsaas.app.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    /**
     * GET /api/tasks
     * ORG_ADMIN: returns all tasks in the org.
     * EMPLOYEE: returns only tasks assigned to them.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<TaskResponse>> getTasks() {
        return ResponseEntity.ok(taskService.getTasks());
    }

    /**
     * GET /api/tasks/{id}
     * Tenant-safe. Employee can only access their own assigned task.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<TaskResponse> getTask(@PathVariable String id) {
        return ResponseEntity.ok(taskService.getTask(id));
    }

    /**
     * POST /api/tasks — ORG_ADMIN only
     */
    @PostMapping
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<TaskResponse> createTask(@Valid @RequestBody CreateTaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.createTask(request));
    }

    /**
     * PUT /api/tasks/{id}
     * ORG_ADMIN: can update all fields.
     * EMPLOYEE: can only update status, submissionNotes, submissionLink.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable String id,
            @Valid @RequestBody UpdateTaskRequest request) {
        return ResponseEntity.ok(taskService.updateTask(id, request));
    }

    /**
     * DELETE /api/tasks/{id} — ORG_ADMIN only
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<Void> deleteTask(@PathVariable String id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }
}
