package com.tenantsaas.app.repository;

import com.tenantsaas.app.model.User;
import com.tenantsaas.app.model.enums.Role;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    /** All users belonging to a given organization (any role). */
    List<User> findByOrganizationId(String organizationId);

    /** Employees (or admins) of a given organization filtered by role. */
    List<User> findByOrganizationIdAndRole(String organizationId, Role role);

    /** Tenant-safe single user lookup — returns empty if userId doesn't belong to the org. */
    Optional<User> findByIdAndOrganizationId(String id, String organizationId);

    /** Count users by organization. */
    long countByOrganizationId(String organizationId);

    /** Count by role across the entire platform (for super admin stats). */
    long countByRole(Role role);

    /** Delete all users belonging to an organization (cascade on org delete). */
    void deleteAllByOrganizationId(String organizationId);
}
