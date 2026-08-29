package com.tenantsaas.app.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateEmployeeRequest {

    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    /** Optional: admin can reset employee password */
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;
}
