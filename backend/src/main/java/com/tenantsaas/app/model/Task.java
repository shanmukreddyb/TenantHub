package com.tenantsaas.app.model;

import com.tenantsaas.app.model.enums.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tasks")
@CompoundIndexes({
    @CompoundIndex(def = "{'organizationId': 1, 'status': 1}", name = "org_status_idx"),
    @CompoundIndex(def = "{'organizationId': 1, 'assignedTo': 1}", name = "org_assignee_idx")
})
public class Task {

    @Id
    private String id;

    private String title;

    private String description;

    /** userId of the assigned employee */
    @Indexed
    private String assignedTo;

    /**
     * ALWAYS set by the server from the authenticated user's JWT.
     * Never trusted from the client request body.
     */
    @Indexed
    private String organizationId;

    @Builder.Default
    private TaskStatus status = TaskStatus.PENDING;

    private LocalDateTime dueDate;

    private String submissionNotes;

    private String submissionLink;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
