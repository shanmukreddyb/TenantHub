package com.tenantsaas.app.repository;

import com.tenantsaas.app.model.Organization;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OrganizationRepository extends MongoRepository<Organization, String> {

    Optional<Organization> findByName(String name);

    boolean existsByName(String name);
}
