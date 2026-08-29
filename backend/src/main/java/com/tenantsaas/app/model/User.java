package com.tenantsaas.app.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.tenantsaas.app.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
@CompoundIndex(def = "{'organizationId': 1, 'role': 1}", name = "org_role_idx")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    /**
     * BCrypt-hashed password. Never serialized in API responses.
     */
    @JsonIgnore
    private String password;

    private Role role;

    /**
     * Null for SUPER_ADMIN. Required for ORG_ADMIN and EMPLOYEE.
     */
    @Indexed
    private String organizationId;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
