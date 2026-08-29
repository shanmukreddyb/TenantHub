package com.tenantsaas.app.dto.request;

import com.tenantsaas.app.model.enums.TaskStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UpdateTaskRequest {

    @Size(min = 2, max = 200, message = "Title must be between 2 and 200 characters")
    private String title;

    @Size(min = 5, message = "Description must be at least 5 characters")
    private String description;

    /** ORG_ADMIN only: reassign task to another employee */
    private String assignedTo;

    /** Both ORG_ADMIN and EMPLOYEE can update status */
    private TaskStatus status;

    /** EMPLOYEE can set their own due date notes */
    private LocalDateTime dueDate;

    /** EMPLOYEE: submission notes */
    @Size(max = 2000, message = "Submission notes cannot exceed 2000 characters")
    private String submissionNotes;

    /** EMPLOYEE: submission link */
    @Size(max = 500, message = "Submission link cannot exceed 500 characters")
    private String submissionLink;
}
