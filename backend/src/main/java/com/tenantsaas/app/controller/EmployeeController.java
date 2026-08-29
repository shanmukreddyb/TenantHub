package com.tenantsaas.app.controller;

import com.tenantsaas.app.dto.request.CreateEmployeeRequest;
import com.tenantsaas.app.dto.request.UpdateEmployeeRequest;
import com.tenantsaas.app.dto.response.UserResponse;
import com.tenantsaas.app.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ORG_ADMIN')") // All employee endpoints require ORG_ADMIN
public class EmployeeController {

    private final EmployeeService employeeService;

    /** GET /api/employees — list all employees in the admin's org */
    @GetMapping
    public ResponseEntity<List<UserResponse>> getEmployees() {
        return ResponseEntity.ok(employeeService.getEmployees());
    }

    /** GET /api/employees/{id} — get one employee (tenant-safe) */
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getEmployee(@PathVariable String id) {
        return ResponseEntity.ok(employeeService.getEmployee(id));
    }

    /** POST /api/employees — create a new employee */
    @PostMapping
    public ResponseEntity<UserResponse> createEmployee(
            @Valid @RequestBody CreateEmployeeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(employeeService.createEmployee(request));
    }

    /** PUT /api/employees/{id} — update name or reset password */
    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateEmployee(
            @PathVariable String id,
            @Valid @RequestBody UpdateEmployeeRequest request) {
        return ResponseEntity.ok(employeeService.updateEmployee(id, request));
    }

    /** DELETE /api/employees/{id} — remove employee from org */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable String id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.noContent().build();
    }
}
