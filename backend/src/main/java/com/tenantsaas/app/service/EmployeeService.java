package com.tenantsaas.app.service;

import com.tenantsaas.app.dto.request.CreateEmployeeRequest;
import com.tenantsaas.app.dto.request.UpdateEmployeeRequest;
import com.tenantsaas.app.dto.response.UserResponse;
import com.tenantsaas.app.exception.ConflictException;
import com.tenantsaas.app.exception.ResourceNotFoundException;
import com.tenantsaas.app.model.User;
import com.tenantsaas.app.model.enums.Role;
import com.tenantsaas.app.repository.UserRepository;
import com.tenantsaas.app.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Returns all EMPLOYEE-role users belonging to the current admin's organization.
     * organizationId is derived from JWT — never from the client.
     */
    public List<UserResponse> getEmployees() {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        return userRepository.findByOrganizationIdAndRole(orgId, Role.EMPLOYEE)
                .stream()
                .map(UserResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * Tenant-safe single employee lookup.
     * Returns 404 if the employee doesn't exist OR belongs to another org.
     */
    public UserResponse getEmployee(String employeeId) {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        User employee = userRepository.findByIdAndOrganizationId(employeeId, orgId)
                .filter(u -> u.getRole() == Role.EMPLOYEE)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        return UserResponse.from(employee);
    }

    /**
     * Creates a new EMPLOYEE within the current admin's organization.
     * The admin sets the initial password, which is immediately BCrypt-hashed.
     */
    public UserResponse createEmployee(CreateEmployeeRequest request) {
        String orgId = SecurityUtils.getCurrentOrganizationId();

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already registered: " + request.getEmail());
        }

        User employee = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.EMPLOYEE)
                .organizationId(orgId) // Always the admin's org, never client-supplied
                .build();

        employee = userRepository.save(employee);
        return UserResponse.from(employee);
    }

    /**
     * Updates an employee's name and optionally resets their password.
     * Tenant-safe: only employees of the current org can be updated.
     */
    public UserResponse updateEmployee(String employeeId, UpdateEmployeeRequest request) {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        User employee = userRepository.findByIdAndOrganizationId(employeeId, orgId)
                .filter(u -> u.getRole() == Role.EMPLOYEE)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        if (StringUtils.hasText(request.getName())) {
            employee.setName(request.getName());
        }

        if (StringUtils.hasText(request.getPassword())) {
            employee.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        employee = userRepository.save(employee);
        return UserResponse.from(employee);
    }

    /**
     * Deletes an employee from the current organization.
     * Tenant-safe: 404 if employee doesn't belong to this org.
     */
    public void deleteEmployee(String employeeId) {
        String orgId = SecurityUtils.getCurrentOrganizationId();
        User employee = userRepository.findByIdAndOrganizationId(employeeId, orgId)
                .filter(u -> u.getRole() == Role.EMPLOYEE)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        userRepository.delete(employee);
    }
}
