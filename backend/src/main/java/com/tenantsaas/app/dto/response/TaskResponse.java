package com.tenantsaas.app.dto.response;

import com.tenantsaas.app.model.Task;
import com.tenantsaas.app.model.enums.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponse {

    private String id;
    private String title;
    private String description;
    private String assignedTo;
    private String organizationId;
    private TaskStatus status;
    private LocalDateTime dueDate;
    private String submissionNotes;
    private String submissionLink;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TaskResponse from(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .assignedTo(task.getAssignedTo())
                .organizationId(task.getOrganizationId())
                .status(task.getStatus())
                .dueDate(task.getDueDate())
                .submissionNotes(task.getSubmissionNotes())
                .submissionLink(task.getSubmissionLink())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
